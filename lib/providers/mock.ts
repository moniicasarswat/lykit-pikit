import { mockDomains } from "@/lib/mock/domains";
import { mockBatch } from "@/lib/mock/names";
import { domainDelayFor, MOCK_FAILURES, MOCK_TIMING, wait } from "@/lib/mock/timing";
import type { DomainProvider, NameProvider } from "@/lib/providers/types";
import { nameId } from "@/lib/types";

/**
 * Stub providers: they answer from the made-up data in lib/mock, after the waits set in lib/mock/timing.ts
 * (a batch takes about a second, each domain check one to two and a half), and can be made to fail there.
 */
export const mockNameProvider: NameProvider = {
  async nextBatch({ batchNumber }) {
    await wait(MOCK_TIMING.batchMs);
    if (MOCK_FAILURES.failNextBatches > 0) {
      MOCK_FAILURES.failNextBatches -= 1;
      throw new Error("The name provider failed (mock).");
    }
    return mockBatch(batchNumber);
  },
};

// Names whose planned failure has already happened: the retry for them works.
const failedOnce = new Set<string>();

export const mockDomainProvider: DomainProvider = {
  async check(name, endings) {
    await wait(domainDelayFor(name));
    const id = nameId(name);
    if (MOCK_FAILURES.failDomainFor !== null && nameId(MOCK_FAILURES.failDomainFor) === id && !failedOnce.has(id)) {
      failedOnce.add(id);
      throw new Error("The domain check failed (mock).");
    }
    return mockDomains(name, endings);
  },
};
