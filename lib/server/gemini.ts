import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import { classifyGeminiError, type GeminiFailureCode } from "@/lib/server/geminiError";

/**
 * The one place the app talks to Gemini (server only: the key never reaches the browser). It guards the free key's small daily allowance:
 *  - every real request is counted in .gemini-usage.json BEFORE it is sent, and refused at GEMINI_DAILY_CAP, so a crash or a retry cannot overspend;
 *  - the same request twice is answered from .gemini-cache/ for free (no call, no count);
 *  - the same request while one is already in flight shares that one call (a dev-mode double render sends one request, not two).
 * Day boundaries follow Google's quota reset (midnight Pacific time).
 */

export class GeminiError extends Error {
  constructor(
    readonly code: GeminiFailureCode,
    message: string,
  ) {
    super(message);
  }
}

const ROOT = process.cwd();
const USAGE_FILE = path.join(ROOT, ".gemini-usage.json");
const CACHE_DIR = path.join(ROOT, ".gemini-cache");
const DEFAULT_TIMEOUT_MS = 45_000; // a slow reply is given up after this (GEMINI_TIMEOUT_MS overrides it; 0 means wait without a limit of our own, for tests)
const DEFAULT_CAP = 8; // when GEMINI_DAILY_CAP is not set: leave a margin under the ~10 a day of the free key. 0 means no cap of our own (testing).

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const num = (value: string | undefined, fallback: number) => (value && Number.isFinite(Number(value)) ? Number(value) : fallback);

export const geminiLimits = () => ({
  dailyCap: num(process.env.GEMINI_DAILY_CAP, DEFAULT_CAP),
  maxCallsPerBatch: Math.max(1, num(process.env.GEMINI_MAX_CALLS_PER_BATCH, 1)),
  poolSize: Math.max(3, num(process.env.GEMINI_POOL_SIZE, 6)),
  timeoutMs: Math.max(0, num(process.env.GEMINI_TIMEOUT_MS, DEFAULT_TIMEOUT_MS)),
});

async function readUsage(): Promise<number> {
  try {
    const parsed = JSON.parse(await fs.readFile(USAGE_FILE, "utf8")) as { day?: string; count?: number };
    return parsed.day === today() && Number.isFinite(parsed.count) ? Number(parsed.count) : 0;
  } catch {
    return 0;
  }
}

/** Takes one request from today's allowance, or says there is none left. Not safe against two servers at once; there is one. */
async function reserveRequest(): Promise<void> {
  const used = await readUsage();
  const cap = geminiLimits().dailyCap;
  if (cap > 0 && used >= cap) throw new GeminiError("app-cap", "The app's own daily cap for Gemini requests is reached.");
  await fs.writeFile(USAGE_FILE, JSON.stringify({ day: today(), count: used + 1 }));
}

const inFlight = new Map<string, Promise<unknown>>();

export type GeminiRequest = {
  system: string;
  prompt: string;
  /** Gemini response schema (OpenAPI subset). */
  schema: unknown;
};

const keyOf = (model: string, req: GeminiRequest) => createHash("sha256").update(JSON.stringify([model, req.system, req.prompt, req.schema])).digest("hex");

/** One real generateContent request to one model: counted against the day's allowance, given up after GEMINI_TIMEOUT_MS, answer parsed. Not cached here. */
async function callModel(model: string, req: GeminiRequest, state: { attempts: number }): Promise<unknown> {
  if (state.attempts >= geminiLimits().maxCallsPerBatch) throw new GeminiError("upstream", "This batch has used its request budget.");
  await reserveRequest();
  state.attempts += 1;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new GeminiError("config", "GEMINI_API_KEY is not set.");

  const controller = new AbortController();
  const { timeoutMs } = geminiLimits();
  const timer = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : undefined;
  const startedAt = Date.now();
  let response: Response;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: req.system }] },
        contents: [{ role: "user", parts: [{ text: req.prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: req.schema,
          temperature: 1,
          thinkingConfig: { thinkingLevel: "low" }, // naming needs little reasoning; the default level made the first real call take over 25 s
        },
      }),
      signal: controller.signal,
    });
  } catch {
    console.log(`[gemini] ${model} gave no answer in ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);
    throw new GeminiError("upstream", "Gemini did not answer in time.");
  } finally {
    if (timer) clearTimeout(timer);
  }

  const body: unknown = await response.json().catch(() => null);
  console.log(`[gemini] ${model} answered ${response.status} in ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);
  if (!response.ok) {
    const failure = classifyGeminiError(response.status, body);
    throw new GeminiError(failure.code, `Gemini answered ${response.status} (${failure.code}).`);
  }
  const text = (body as { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null)?.candidates?.[0]?.content?.parts?.[0]?.text;
  try {
    return JSON.parse(text ?? "");
  } catch {
    throw new GeminiError("bad-output", "Gemini answered with text that is not valid JSON.");
  }
}

/**
 * The failures a different model may get past: no answer in time, an overloaded model (503), a per-minute limit, text that is not JSON, and the free key's
 * DAILY limit, which Google counts per model (the backup model has its own allowance). Not the app's own cap or a setup error.
 */
const mayTryBackup = (code: GeminiFailureCode) => code === "upstream" || code === "rate-limit" || code === "bad-output" || code === "daily-limit";

/**
 * One generateContent request, counted, cached and de-duplicated. `attempts` is how many real requests this batch has already used. If the main model
 * (GEMINI_MODEL) gives no answer in time or is overloaded, the backup model (GEMINI_FALLBACK_MODEL, when set) is tried once more in the same call, as long
 * as the batch's request budget (GEMINI_MAX_CALLS_PER_BATCH) allows it. An answer is cached under the main model's key so an identical request is replayed for free.
 */
export async function generateJson(req: GeminiRequest, state: { attempts: number }): Promise<{ json: unknown; fromCache: boolean }> {
  const main = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const backup = process.env.GEMINI_FALLBACK_MODEL && process.env.GEMINI_FALLBACK_MODEL !== main ? process.env.GEMINI_FALLBACK_MODEL : undefined;
  const key = keyOf(main, req);
  const cacheFile = path.join(CACHE_DIR, key + ".json");

  try {
    return { json: JSON.parse(await fs.readFile(cacheFile, "utf8")), fromCache: true };
  } catch {
    /* not cached */
  }

  const pending = inFlight.get(key);
  if (pending) return { json: await pending, fromCache: true };

  const work = (async () => {
    let json: unknown;
    try {
      json = await callModel(main, req, state);
    } catch (error) {
      if (!backup || !(error instanceof GeminiError) || !mayTryBackup(error.code) || state.attempts >= geminiLimits().maxCallsPerBatch) throw error;
      console.log(`[gemini] ${main} failed (${error.code}); trying the backup model ${backup}`);
      json = await callModel(backup, req, state);
    }
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cacheFile, JSON.stringify(json));
    return json;
  })();

  inFlight.set(key, work);
  try {
    return { json: await work, fromCache: false };
  } finally {
    // Shared only while the call runs. A success is then in .gemini-cache; a failure must not be handed to a later retry.
    inFlight.delete(key);
  }
}
