/**
 * What a Gemini error response means for the app. One case is told apart on purpose: the free key's DAILY limit is used up. Everything else is
 * "something went wrong" (the screens show their usual wording).
 *
 * The daily limit is HTTP 429 with error.status "RESOURCE_EXHAUSTED" and a QuotaFailure detail whose quotaId names a per-DAY quota, for example
 * "GenerateRequestsPerDayPerProjectPerModel-FreeTier". A per-minute 429 uses "...PerMinute..." and clears by itself. The quotaId shape is taken from
 * Google developer-forum logs, not an official page, so it is checked against a canned body in the tests and confirmed by the first real daily-limit hit.
 */
/** "app-cap" is the app's own request cap (GEMINI_DAILY_CAP) refusing before Google is asked; it is not Google's daily limit and is worded differently. */
export type GeminiFailureCode = "daily-limit" | "app-cap" | "rate-limit" | "config" | "upstream" | "bad-output";

export type GeminiFailure = { code: GeminiFailureCode; retryAfterMs?: number };

type Violation = { quotaId?: string; quotaMetric?: string; quotaValue?: string };
type Detail = { "@type"?: string; violations?: Violation[]; retryDelay?: string };

const retryDelayMs = (text: string | undefined) => {
  const seconds = text ? Number.parseFloat(text) : Number.NaN; // "58.165555748s"
  return Number.isFinite(seconds) ? Math.ceil(seconds * 1000) : undefined;
};

export function classifyGeminiError(status: number, body: unknown): GeminiFailure {
  const error = (body as { error?: { status?: string; message?: string; details?: Detail[] } } | null)?.error;
  if (status === 429) {
    const details = Array.isArray(error?.details) ? error.details : [];
    const violations = details.flatMap((d) => d.violations ?? []);
    // A quota with a limit of 0 means the key cannot use this model at all: a setup problem, not today's allowance (checked first, because
    // such a quota can also be a per-day one).
    if (violations.length > 0 && violations.every((v) => v.quotaValue === "0")) return { code: "config" };
    const daily = violations.some((v) => /PerDay/i.test(`${v.quotaId ?? ""} ${v.quotaMetric ?? ""}`));
    if (daily) return { code: "daily-limit" };
    const retry = retryDelayMs(details.find((d) => String(d["@type"]).endsWith("RetryInfo"))?.retryDelay);
    return { code: "rate-limit", retryAfterMs: retry };
  }
  if (status === 400 || status === 401 || status === 403 || status === 404) return { code: "config" };
  return { code: "upstream" };
}
