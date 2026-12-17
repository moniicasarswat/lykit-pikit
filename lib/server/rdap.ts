import { domainLabel, isEndingForm } from "@/lib/server/rules";

/**
 * Domain availability from the registries' own RDAP services (docs/03-PRD-humanized.md section 9, FR-DOM-1): 404 means the domain is not registered
 * (available), 200 means it is (taken). The registry for an ending comes from the IANA bootstrap file. An ending with no RDAP service is NOT guessed:
 * it gets no answer, and the card shows "Couldn't check domains" (decisions R6, P1). Free to call; it never touches the Gemini allowance.
 */

const BOOTSTRAP_URL = "https://data.iana.org/rdap/dns.json";
const BOOTSTRAP_TTL_MS = 24 * 60 * 60 * 1000;
const RESULT_TTL_MS = 10 * 60 * 1000; // FR-DOM-10
const ATTEMPT_TIMEOUT_MS = 3500; // 3 attempts plus the pauses (about 11 s at worst) are all the screen waits for one try (FR-CARD-4)
const BACKOFF_MS = [250, 500];
const MAX_PARALLEL = 12; // one batch of three names asks about nine endings at most: none of them waits for a free place, which would count toward the screen's limit

export type DomainAnswer = { domain: string; ending: string; status: "available" | "taken" };

let bootstrap: { at: number; byTld: Map<string, string> } | null = null;

async function registryFor(tld: string): Promise<string | null> {
  if (!bootstrap || Date.now() - bootstrap.at > BOOTSTRAP_TTL_MS) {
    const response = await fetch(BOOTSTRAP_URL, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error("The RDAP bootstrap file could not be read.");
    const file = (await response.json()) as { services: [string[], string[]][] };
    const byTld = new Map<string, string>();
    for (const [tlds, urls] of file.services) {
      const url = urls.find((u) => u.startsWith("https://")) ?? urls[0];
      for (const t of tlds) byTld.set(t.toLowerCase(), url.endsWith("/") ? url : url + "/");
    }
    bootstrap = { at: Date.now(), byTld };
  }
  return bootstrap.byTld.get(tld) ?? null;
}

/**
 * Every ending the app can check: those the IANA bootstrap file gives a registry lookup service (about 1,200), as ".design", ".wtf"..., in alphabetical order.
 * Endings written in other scripts ("xn--...") and second-level ones (".co.uk") are not in the list; a second-level ending can still be typed in.
 */
export async function listEndings(): Promise<string[]> {
  await registryFor("com"); // loads the bootstrap file when it is not held yet
  const out: string[] = [];
  for (const tld of bootstrap?.byTld.keys() ?? []) if (/^[a-z]{2,}$/.test(tld)) out.push("." + tld);
  return out.sort((a, b) => a.localeCompare(b));
}

const PSL_URL = "https://publicsuffix.org/list/public_suffix_list.dat";
let secondLevel: { at: number; list: string[] } | null = null;

/**
 * The second-level endings that are real (".co.in", ".co.uk", ".com.au"...): the two-word entries of the ICANN part of the public suffix list whose last
 * word is an ending the app can check. Used only to tell a real typed ending from a made-up one (docs/03-PRD-humanized.md FR-DOM-9). If the list cannot
 * be read the answer is empty, so only plain endings are accepted.
 */
export async function listSecondLevelEndings(): Promise<string[]> {
  if (secondLevel && Date.now() - secondLevel.at < BOOTSTRAP_TTL_MS) return secondLevel.list;
  try {
    await registryFor("com");
    const response = await fetch(PSL_URL, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error("no list");
    const text = await response.text();
    const a = text.indexOf("===BEGIN ICANN DOMAINS===");
    const b = text.indexOf("===END ICANN DOMAINS===");
    const list = text
      .slice(a, b)
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => /^[a-z]+\.[a-z]+$/.test(l) && bootstrap?.byTld.has(l.split(".")[1]))
      .map((l) => "." + l)
      .sort((x, y) => x.localeCompare(y));
    secondLevel = { at: Date.now(), list };
    return list;
  } catch {
    return secondLevel?.list ?? [];
  }
}

const results = new Map<string, { at: number; status: "available" | "taken" }>();
const inflight = new Map<string, Promise<"available" | "taken">>();
let running = 0;
const waiting: (() => void)[] = [];
async function slot<T>(job: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL) await new Promise<void>((resolve) => waiting.push(resolve));
  running += 1;
  try {
    return await job();
  } finally {
    running -= 1;
    waiting.shift()?.();
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Some registries limit how fast they answer: measured on 2026-11-29, the .shop registry (GMO) answers about six lookups in a few seconds, then gives 429 with
// "retry-after: 0" for about ten seconds. Trying again after a quarter of a second only gets blocked again, so after a 429 every lookup to that registry waits.
const RATE_LIMIT_PAUSE_MS = 10000;
const blockedUntil = new Map<string, number>(); // registry address -> when lookups may go again
// A registry that has limited us is then asked one lookup at a time, this far apart, for two minutes (otherwise every waiting lookup would wake up at once and be blocked again).
const SPACING_MS = 1500;
const LIMITED_MEMORY_MS = 2 * 60 * 1000;
const limitedAt = new Map<string, number>(); // registry address -> when it last said 429
const nextStart = new Map<string, number>(); // registry address -> the earliest start of the next lookup

async function lookup(domain: string, base: string): Promise<"available" | "taken"> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= BACKOFF_MS.length; attempt++) {
    if (attempt > 0) await pause(BACKOFF_MS[attempt - 1]);
    const blocked = (blockedUntil.get(base) ?? 0) - Date.now();
    if (blocked > 0) await pause(Math.min(blocked, RATE_LIMIT_PAUSE_MS + 1000));
    if (Date.now() - (limitedAt.get(base) ?? 0) < LIMITED_MEMORY_MS) {
      const start = Math.max(Date.now(), nextStart.get(base) ?? 0);
      nextStart.set(base, start + SPACING_MS);
      await pause(start - Date.now());
    }
    try {
      const response = await fetch(`${base}domain/${domain}`, { headers: { accept: "application/rdap+json" }, signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS) });
      if (response.status === 404) return "available";
      if (response.status === 200) return "taken";
      if (response.status === 429) {
        const asked = Number(response.headers.get("retry-after")); // often 0 or missing: not a real wait
        const pauseMs = asked > 0 ? Math.min(asked * 1000, 15000) : RATE_LIMIT_PAUSE_MS;
        if ((blockedUntil.get(base) ?? 0) < Date.now()) console.warn(`[rdap] ${base} is limiting requests (429): lookups to it wait ${(pauseMs / 1000).toFixed(0)} s`);
        blockedUntil.set(base, Date.now() + pauseMs);
        limitedAt.set(base, Date.now());
      }
      lastError = new Error(`RDAP answered ${response.status}`); // 429 and 5xx: try again after the pause
    } catch (error) {
      lastError = error; // timeout or network
    }
  }
  throw lastError;
}

const reason = (error: unknown) => (error instanceof Error ? (error.name === "TimeoutError" ? `no answer in ${ATTEMPT_TIMEOUT_MS / 1000} s` : error.message) : String(error)).slice(0, 80);

/** The answers for one name across several endings. An ending that could not be checked is left out of the list. */
export async function checkDomains(name: string, endings: readonly string[]): Promise<DomainAnswer[]> {
  const label = domainLabel(name);
  if (!label) return []; // not valid as a domain: never a made-up answer
  const wanted = Array.from(new Set(endings.filter(isEndingForm))).slice(0, 12);
  const answers = await Promise.all(
    wanted.map(async (ending): Promise<DomainAnswer | null> => {
      const domain = label + ending;
      const cached = results.get(domain);
      if (cached && Date.now() - cached.at < RESULT_TTL_MS) return { domain, ending, status: cached.status };
      try {
        const base = await registryFor(ending.slice(ending.lastIndexOf(".") + 1));
        if (!base) {
          console.warn(`[rdap] ${ending}: no lookup service for this ending, so it cannot be checked`);
          return null;
        }
        const started = Date.now();
        // The same domain asked about again while a lookup is still running (a Retry, or two screens) joins it: more requests would only keep a limiting registry blocked.
        let job = inflight.get(domain);
        if (!job) {
          job = slot(() => lookup(domain, base)).finally(() => inflight.delete(domain));
          inflight.set(domain, job);
        }
        const status = await job;
        results.set(domain, { at: Date.now(), status });
        if (Date.now() - started > 3000) console.log(`[rdap] ${domain}: ${status}, slow (${((Date.now() - started) / 1000).toFixed(1)} s)`);
        return { domain, ending, status };
      } catch (error) {
        console.warn(`[rdap] ${domain}: could not be checked (${reason(error)})`);
        return null;
      }
    }),
  );
  return answers.filter((a): a is DomainAnswer => a !== null);
}
