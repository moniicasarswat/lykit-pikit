import { renderAnswers } from "@/lib/questionText";
import { ProviderError, setFailureKind } from "@/lib/providers/failure";
import type { DomainProvider, NameProvider } from "@/lib/providers/types";
import { SAMPLE_INFERRED_FILTERS, STORAGE_KEY, type Session } from "@/lib/session/session";
import { nameId, type Analysis, type Batch, type DomainResult, type NameRecord, type NameScores } from "@/lib/types";

/**
 * The real providers: they call the app's own server routes (/api/generate, /api/domains), which hold the Gemini key and talk to Gemini and to the
 * registries. They have the same shape as the stubs, so the screens do not know the difference. Switched on with NEXT_PUBLIC_PROVIDERS=live.
 */
export const liveEnabled = process.env.NEXT_PUBLIC_PROVIDERS === "live";

/** The session in the tab, for what the screens do not pass in: the names already shown (never suggested twice, FR-GEN-5) and the ticked endings. */
function sessionInTab(): Session | undefined {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as { session?: Session }).session : undefined;
  } catch {
    return undefined;
  }
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export const liveNameProvider: NameProvider = {
  async nextBatch(input) {
    // The suggestions page starts with filters that are still made up (SAMPLE_INFERRED_FILTERS, until the description analysis fills them); they
    // are not the visitor's choices, so they are not sent. Filters the visitor changed are.
    const f = input.filters;
    const madeUp = f && sameSet(f.styles, SAMPLE_INFERRED_FILTERS.styles) && sameSet(f.regions, SAMPLE_INFERRED_FILTERS.regions) && sameSet(f.businessTypes, SAMPLE_INFERRED_FILTERS.businessTypes) && f.length === null;
    const tab = sessionInTab();
    // The endings ticked with the Extension menu's Check (or set from the description) and how to read them also decide which names fill the batch.
    const filterEndings = tab?.checkEndings && tab.checkEndings.length > 0 ? tab.checkEndings : undefined;
    let response: Response;
    try {
      response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          batchNumber: input.batchNumber,
          description: input.description,
          notes: input.notes,
          filters: madeUp ? undefined : f,
          shownNames: tab ? Object.values(tab.names).map((r) => r.name) : [],
          endings: filterEndings,
          endingMatch: filterEndings ? (tab?.endingMatch ?? "any") : undefined,
          country: tab?.country,
          answers: renderAnswers(input.answers),
          readSuggestion: input.readSuggestion,
        }),
      });
    } catch {
      setFailureKind("other");
      throw new ProviderError("other", "The name request could not be sent.");
    }
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { code?: string; message?: string; attempts?: number } | null;
      const kind = body?.code === "daily-limit" ? "daily-limit" : body?.code === "app-cap" ? "cap" : body?.code === "off-topic" ? "off-topic" : "other";
      setFailureKind(kind === "off-topic" ? "other" : kind); // an off-topic description is not a failure: the entry screen shows its own message
      throw new ProviderError(kind, body?.message ?? "The name request failed.", (body?.attempts ?? 0) >= 2);
    }
    setFailureKind("other");
    const body = (await response.json()) as {
      names: { name: string; style: NameRecord["style"]; reasons: [string, string, string]; scores: NameScores; domainWord?: string }[];
      analysis?: Analysis;
      note?: "few-matches";
    };
    const names = body.names.map((n): NameRecord => ({ id: nameId(n.name), name: n.name, style: n.style, origin: "Generated", reasons: n.reasons, scores: n.scores, domainWord: n.domainWord }));
    const batch: Batch = { names, analysis: body.analysis, note: body.note };
    return batch;
  },
};

/**
 * Gemini's ratings for names that have none (names typed into Compare): one request for all of them (POST /api/score). A name Gemini left out is
 * missing from the answer. A daily limit is told apart from other failures, like batches (lib/providers/failure.ts).
 */
export async function scoreNames(description: string, names: string[]): Promise<Record<string, NameScores>> {
  let response: Response;
  try {
    response = await fetch("/api/score", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description, names }) });
  } catch {
    setFailureKind("other");
    throw new ProviderError("other", "The score request could not be sent.");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { code?: string; message?: string } | null;
    const kind = body?.code === "daily-limit" ? "daily-limit" : body?.code === "app-cap" ? "cap" : "other";
    setFailureKind(kind);
    throw new ProviderError(kind, body?.message ?? "The score request failed.");
  }
  setFailureKind("other");
  const body = (await response.json()) as { scores: { name: string; easyToSay: NameScores["easyToSay"]; fit: NameScores["fit"]; memorable: NameScores["memorable"]; wordCommonality: NameScores["wordCommonality"] }[] };
  return Object.fromEntries(body.scores.map((s) => [nameId(s.name), { easyToSay: s.easyToSay, fit: s.fit, memorable: s.memorable, wordCommonality: s.wordCommonality }]));
}

export const liveDomainProvider: DomainProvider = {
  async check(name, endings) {
    const response = await fetch("/api/domains", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, endings }),
    });
    if (!response.ok) throw new Error("The domain check failed.");
    const body = (await response.json()) as { results: DomainResult[] };
    return body.results; // an ending missing here is shown as "Couldn't check domains" by lib/domainChecks.ts
  },
};
