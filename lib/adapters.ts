import type { CompareCardData } from "@/components/CompareCard";
import type { DomainChip, NameCardArrangement, NameStyle } from "@/components/NameCard";
import { brandFor } from "@/components/nameLooks";
import { mockDomains } from "@/lib/mock/domains";
import { mockScores } from "@/lib/mock/scores";
import { DEFAULT_ENDINGS, type NameRecord } from "@/lib/types";

/**
 * One name, two screens. These turn a NameRecord into what the suggestions card and the Compare card draw, so the same
 * name shows the same look, the same domain results and the same pointers wherever it appears.
 */

export const ARRANGEMENTS: NameCardArrangement[] = ["chips-above-left", "chips-below-right", "chips-above-right"];

export function toNameCard(record: NameRecord, index: number) {
  const chips: DomainChip[] = mockDomains(record.name, DEFAULT_ENDINGS).map((d) => ({ suffix: d.ending, status: d.status }));
  return {
    name: record.name,
    // Only generated names are drawn as suggestion cards; a typed-in name has no style there.
    style: (record.style === "Your name" ? "Coined" : record.style) as NameStyle,
    reasons: record.reasons ?? (["Added by you", "Checked for domains", "Compare it with the others"] as [string, string, string]),
    brand: brandFor(record.name),
    domainChips: chips,
    arrangement: ARRANGEMENTS[index % ARRANGEMENTS.length],
  };
}

export function toCompareCard(record: NameRecord, endings: readonly string[] = DEFAULT_ENDINGS): CompareCardData {
  const brand = brandFor(record.name);
  const s = mockScores(record.name);
  return {
    name: record.name,
    style: record.style,
    look: { fill: brand.fill, color: brand.color },
    origin: record.origin,
    domains: mockDomains(record.name, endings).map((d) => ({ domain: d.domain, status: d.status })),
    easyToSay: s.easyToSay,
    fit: s.fit,
    memorable: s.memorable,
    length: s.length,
    wordCommonality: s.wordCommonality,
  };
}
