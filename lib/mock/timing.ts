import { nameId } from "@/lib/types";

/**
 * How long the made-up providers take to answer, so the waiting screens can be seen and tuned (the loading plan in
 * docs/progress.md). The real providers set their own timing; nothing else reads these numbers.
 */
export const MOCK_TIMING = {
  /** A batch of three names (the AI call). */
  batchMs: 1200,
  /** One domain check takes between these two, a different time for each name so the cards do not finish together. */
  domainMinMs: 800,
  domainMaxMs: 2400,
  /** A card check that runs longer than this counts as failed (FR-CARD-4). */
  domainTimeoutMs: 15000,
};

/**
 * Switches to make the failure states appear. Both are off. `failDomainFor` is a name whose first domain check fails
 * (its retry then works); `failNextBatches` is how many batch requests in a row fail before one works.
 */
export const MOCK_FAILURES: { failDomainFor: string | null; failNextBatches: number } = {
  failDomainFor: null,
  failNextBatches: 0,
};

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The same name always takes the same time, between the two limits. */
export function domainDelayFor(name: string): number {
  let h = 0;
  for (const ch of nameId(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const { domainMinMs, domainMaxMs } = MOCK_TIMING;
  return domainMinMs + (h % (domainMaxMs - domainMinMs + 1));
}
