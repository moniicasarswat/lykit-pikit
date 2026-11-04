import type { FilterState } from "@/components/FiltersBar";
import type { Batch, DomainResult } from "@/lib/types";

/**
 * The two providers the app talks to (docs/04-build-phases.md, Phase 0). Each has a stub in lib/providers/mock.ts;
 * the real ones (an AI call, registry lookups) replace the stubs later without changing the screens.
 */

/**
 * What a batch is made from (PRD section 10, POST /api/generate): the description, the suggestions the visitor added (notes: they are there to
 * improve the names, so every later batch is made with them), the applied filters and the answers to the questions. The made-up stub ignores
 * everything but the batch number; a real provider uses all of it.
 */
export type NextBatchInput = {
  batchNumber: number;
  description: string | null;
  notes?: string[];
  filters?: FilterState;
  answers?: Record<number, unknown>;
  /** A suggestion was just added: the real provider also reads it for the filters it states. */
  readSuggestion?: boolean;
};

export interface NameProvider {
  /** The next batch of names for a session (batch 1 also carries the analysis of the description). `batchNumber` is 1 to 15. */
  nextBatch(input: NextBatchInput): Promise<Batch>;
}

export interface DomainProvider {
  /** Free or taken for each ending on a name. */
  check(name: string, endings: readonly string[]): Promise<DomainResult[]>;
}
