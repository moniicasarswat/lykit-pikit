import { mockDomains } from "@/lib/mock/domains";
import { mockBatch } from "@/lib/mock/names";
import type { DomainProvider, NameProvider } from "@/lib/providers/types";

/** Stub providers: they answer at once from the made-up data in lib/mock. */
export const mockNameProvider: NameProvider = {
  async nextBatch({ batchNumber }) {
    return mockBatch(batchNumber);
  },
};

export const mockDomainProvider: DomainProvider = {
  async check(name, endings) {
    return mockDomains(name, endings);
  },
};
