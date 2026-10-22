import type { DomainResult, NameRecord } from "@/lib/types";

/**
 * The two providers the app talks to (docs/04-build-phases.md, Phase 0). Each has a stub in lib/providers/mock.ts;
 * the real ones (an AI call, registry lookups) replace the stubs later without changing the screens.
 */

export interface NameProvider {
  /** The next batch of names for a session. `batchNumber` is 1 to 15. */
  nextBatch(input: { batchNumber: number; description: string | null }): Promise<NameRecord[]>;
}

export interface DomainProvider {
  /** Free or taken for each ending on a name. */
  check(name: string, endings: readonly string[]): Promise<DomainResult[]>;
}
