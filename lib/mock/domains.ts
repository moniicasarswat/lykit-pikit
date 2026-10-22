import type { DomainResult, DomainStatus } from "@/lib/types";

/**
 * MADE-UP domain results. Live registry lookups (FR-DOM) are not built. A name always reads the same: the six sample
 * names have fixed results, and every other domain gets a fixed guess from its text.
 */

/** The text a domain is built from: lower case, "&" as "and", letters and digits only ("Bajra & Co" is "bajraandco"). */
export const domainBase = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "") || "name";

type Triple = [DomainStatus, DomainStatus, DomainStatus];
const T = "taken" as const;
const A = "available" as const;

// The results for the sample names, in the order .com, .in, .shop (the same as the Figma frames).
const KNOWN: Record<string, Triple> = {
  milletly: [T, A, A],
  crumbaya: [T, A, A],
  bajraandco: [T, A, A],
  brightloom: [A, T, A],
  tandoora: [A, A, T],
  hearthandhand: [T, T, A],
};
const KNOWN_ENDINGS = [".com", ".in", ".shop"];

const guess = (domain: string): DomainStatus => {
  let sum = 0;
  for (const ch of domain) sum = (sum * 31 + ch.charCodeAt(0)) % 9973;
  return sum % 2 === 0 ? A : T;
};

export function mockDomainStatus(name: string, ending: string): DomainStatus {
  const base = domainBase(name);
  const i = KNOWN_ENDINGS.indexOf(ending);
  if (KNOWN[base] && i >= 0) return KNOWN[base][i];
  return guess(base + ending);
}

export function mockDomains(name: string, endings: readonly string[]): DomainResult[] {
  const base = domainBase(name);
  return endings.map((ending) => ({ domain: base + ending, ending, status: mockDomainStatus(name, ending) }));
}
