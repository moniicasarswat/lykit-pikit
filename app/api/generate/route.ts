import { NextResponse } from "next/server";

import { COUNTRIES, regionalLanguageOf } from "@/lib/countries";
import { defaultEndings, normaliseEndings } from "@/lib/endings";
import type { Analysis } from "@/lib/types";
import { GeminiError, generateJson, geminiLimits } from "@/lib/server/gemini";
import { assemble, chooseDomains } from "@/lib/server/matchNames";
import { buildPrompt, responseSchema, SYSTEM, type GenerateInput } from "@/lib/server/prompt";
import { domainLabel, filterCandidates, pickThree, type Candidate } from "@/lib/server/rules";

/**
 * POST /api/generate (docs/03-PRD-humanized.md section 10.3): the next batch of three names, each with its style, three points,
 * quality bands and, when the plain name's domain is not free where the visitor asked, a prefix or suffix domain word. One Gemini request per batch
 * (GEMINI_MAX_CALLS_PER_BATCH); batch 1 also reads the description (FR-ANA-1) and returns the analysis the screens apply as chips.
 * Failures answer with a stable { code, message }: "daily-limit" is the one the screens word differently; every other failure is "failed".
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** `attempts` is how many real Gemini requests this call used; the screen does not retry on its own when the server already tried the backup model. */
const fail = (status: number, code: "daily-limit" | "app-cap" | "failed" | "off-topic", message: string, attempts = 0) => NextResponse.json({ code, message, attempts }, { status });

const strings = (value: unknown, maxItems: number, maxLength: number): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").map((v) => v.slice(0, maxLength)).slice(0, maxItems) : [];

const STYLE_NAMES = ["Descriptive", "Compound", "Blend", "Evocative", "Coined", "Twisted", "Regional"];

/** What Gemini read from the description, cleaned: a known country, valid styles, a sane length, at most three valid endings (the three most common if more). */
function cleanAnalysis(raw: unknown, fromSuggestion = false): Analysis {
  const a = (raw ?? {}) as Record<string, unknown>;
  const code = typeof a.country === "string" ? a.country.trim().toUpperCase() : "";
  const country = COUNTRIES.some((c) => c.code === code) ? code : "";
  const scope = ["local", "national", "global", "unknown"].includes(a.scope as string) ? (a.scope as Analysis["scope"]) : "unknown";
  const len = Array.isArray(a.length) && a.length.length === 2 ? a.length.map(Number) : null;
  const length = len && len.every((n) => Number.isInteger(n) && n >= 2 && n <= 24) && len[0] <= len[1] ? ([len[0], len[1]] as [number, number]) : null;
  // The whole range (2 to 24 letters) is no limit at all: no chip.
  const stated = length && !(length[0] <= 2 && length[1] >= 24) ? length : null;
  const endings = normaliseEndings(strings(a.endings, 12, 24));
  return {
    country,
    scope,
    businessType: typeof a.businessType === "string" ? a.businessType.trim().slice(0, 40) : "",
    styles: strings(a.styles, 7, 20).filter((s) => STYLE_NAMES.includes(s)),
    length: stated,
    // A suggestion states endings or nothing: no default endings are made up for it.
    endings: endings.length ? endings : fromSuggestion ? [] : defaultEndings(country),
    endingMatch: a.endingMatch === "all" ? "all" : "any",
    ...(fromSuggestion ? { fromSuggestion: true } : {}),
  };
}

export async function POST(request: Request) {
  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return fail(400, "failed", "The request could not be read.");
  }
  const description = typeof raw.description === "string" ? raw.description.trim().slice(0, 1000) : "";
  const batchNumber = Number(raw.batchNumber);
  if (!description || !Number.isInteger(batchNumber) || batchNumber < 1 || batchNumber > 15) return fail(400, "failed", "A description and a batch number from 1 to 15 are needed.");

  const filters = (raw.filters ?? {}) as Record<string, unknown>;
  const length = Array.isArray(filters.length) && filters.length.length === 2 ? ([Number(filters.length[0]), Number(filters.length[1])] as [number, number]) : null;
  const requestStyles = strings(filters.styles, 7, 20);
  const notes = strings(raw.notes, 50, 200);
  const shown = strings(raw.shownNames, 300, 40);
  const requestEndings = normaliseEndings(strings(raw.endings, 12, 24));
  const requestMatch: "any" | "all" = raw.endingMatch === "all" ? "all" : "any";
  const requestCountry = typeof raw.country === "string" ? raw.country.trim().toUpperCase().slice(0, 2) : "";
  const limits = geminiLimits();

  const input: GenerateInput = {
    batchNumber,
    description,
    notes,
    styles: requestStyles,
    regions: strings(filters.regions, 10, 40),
    businessTypes: strings(filters.businessTypes, 10, 40),
    length: length && length.every(Number.isFinite) ? length : null,
    avoid: shown.slice(-60),
    poolSize: limits.poolSize,
    country: requestCountry,
    endings: requestEndings,
    endingMatch: requestMatch,
    answers: strings(raw.answers, 12, 400),
    readSuggestion: raw.readSuggestion === true && batchNumber > 1 && notes.length > 0,
  };

  const state = { attempts: 0 };
  const avoid = new Set(shown.map(domainLabel).filter((l): l is string => l !== null));

  try {
    // Fewer than three good names after filtering: ask again while the request budget allows (FR-GEN-7); with a budget of one this ends in the error.
    for (;;) {
      const { json } = await generateJson({ system: SYSTEM, prompt: buildPrompt(input), schema: responseSchema() }, state);
      const answer = json as { offTopic?: boolean; analysis?: unknown; names?: Candidate[] };
      if (answer.offTopic) return fail(422, "off-topic", "That does not look like something that needs a name.");

      const analysis = batchNumber === 1 ? cleanAnalysis(answer.analysis) : input.readSuggestion ? cleanAnalysis(answer.analysis, true) : undefined;
      const country = analysis?.country || requestCountry;
      // Regional names only for one of the six countries, and not for a global business.
      const allowRegional = Boolean(regionalLanguageOf(country)) && analysis?.scope !== "global";
      // What a new suggestion states wins for this batch (the visitor's latest input); otherwise the filters sent, then the analysis of batch 1.
      const fromSuggestion = analysis?.fromSuggestion === true;
      const styles = fromSuggestion && analysis.styles.length ? analysis.styles : requestStyles.length ? requestStyles : (analysis?.styles ?? []);
      const suggestedEndings = fromSuggestion && analysis.endings.length > 0;
      const endings = suggestedEndings ? analysis.endings : requestEndings.length ? requestEndings : (analysis?.endings ?? []);
      const mode = suggestedEndings ? analysis.endingMatch : requestEndings.length ? requestMatch : (analysis?.endingMatch ?? "any");

      const good = filterCandidates(Array.isArray(answer.names) ? answer.names : [], { avoid, allowRegional });
      let three;
      let note: "few-matches" | undefined;
      if (endings.length > 0) {
        ({ three, note } = assemble(await chooseDomains(good, endings, mode), { styles, batchNumber }));
      } else {
        three = pickThree(good, { styles, batchNumber });
      }

      if (three.length === 3) {
        const names = three.map((n) => ({
          name: n.name,
          style: n.style,
          reasons: n.reasons,
          scores: n.scores,
          domainWord: "domainWord" in n ? (n as { domainWord?: string }).domainWord : undefined,
        }));
        return NextResponse.json({ names, analysis, note });
      }
      if (state.attempts >= geminiLimits().maxCallsPerBatch) return fail(502, "failed", "Too few usable names came back.", state.attempts);
      input.avoid = [...input.avoid, ...good.map((g) => g.name)]; // the retry asks for different names
    }
  } catch (error) {
    if (error instanceof GeminiError) {
      console.warn(`[generate] ${error.code}: ${error.message}`);
      if (error.code === "daily-limit") return fail(429, "daily-limit", "Today's free name-making limit is used up.");
      if (error.code === "app-cap") return fail(429, "app-cap", "The app's own limit on name requests for today is reached.");
    } else {
      console.error("[generate]", error);
    }
    return fail(502, "failed", "Something went wrong, try again", state.attempts);
  }
}
