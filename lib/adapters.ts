import type { CompareCardData } from "@/components/CompareCard";
import type { CardState, DomainChip, NameCardArrangement, NameStyle } from "@/components/NameCard";
import { brandFor } from "@/components/nameLooks";
import type { DomainCheck } from "@/lib/domainChecks";
import { domainBase, mockDomains } from "@/lib/mock/domains";
import { mockScores } from "@/lib/mock/scores";
import { DEFAULT_ENDINGS, type NameRecord } from "@/lib/types";

/**
 * One name, two screens. These turn a NameRecord into what the suggestions card and the Compare card draw, so the same
 * name shows the same look, the same domain results and the same pointers wherever it appears.
 * `check` is the state of the name's domain check (lib/domainChecks): checking, failed or ready with results. Left out,
 * the made-up results are used at once (the demo and review pages).
 */

export const ARRANGEMENTS: NameCardArrangement[] = ["chips-above-left", "chips-below-right", "chips-above-right"];

export function toNameCard(record: NameRecord, index: number, check?: DomainCheck) {
  const results = check ? (check.status === "ready" ? check.results : []) : mockDomains(record.name, DEFAULT_ENDINGS);
  const chips: DomainChip[] = results.map((d) => ({ suffix: d.ending, status: d.status }));
  const cardState: CardState = check ? (check.status === "ready" ? "ready" : check.status) : "ready";
  return {
    name: record.name,
    // Only generated names are drawn as suggestion cards; a typed-in name has no style there.
    style: (record.style === "Your name" ? "Coined" : record.style) as NameStyle,
    reasons: record.reasons ?? (["Added by you", "Checked for domains", "Compare it with the others"] as [string, string, string]),
    brand: brandFor(record.name, record.origin),
    domainChips: chips,
    cardState,
    domainWord: record.domainWord,
    arrangement: ARRANGEMENTS[index % ARRANGEMENTS.length],
  };
}

export function toCompareCard(record: NameRecord, endings: readonly string[] = DEFAULT_ENDINGS, check?: DomainCheck, live = false): CompareCardData {
  const brand = brandFor(record.name, record.origin);
  // The bands the AI gave a generated name; length and word commonality (and every pointer of a typed-in name) are still made up.
  const s = { ...mockScores(record.name), ...record.scores };
  const base = record.domainWord ?? domainBase(record.name);
  // Ready: one row per ending with its result. Checking or failed: the same rows, but without a result yet.
  const domains: CompareCardData["domains"] = !check
    ? mockDomains(record.name, endings).map((d) => ({ domain: d.domain, status: d.status }))
    : check.status === "ready"
      ? check.results.map((d) => ({ domain: d.domain, status: d.status }))
      : endings.map((e) => ({ domain: base + e, status: check.status }));
  return {
    name: record.name,
    style: record.style,
    look: { fill: brand.fill, color: brand.color },
    origin: record.origin,
    domains,
    easyToSay: s.easyToSay,
    fit: s.fit,
    memorable: s.memorable,
    length: s.length,
    wordCommonality: s.wordCommonality,
    // With the real providers a name without ratings (typed in, not rated yet) shows quiet placeholders until Gemini has rated it (no made-up values).
    scoring: live && !record.scores ? true : undefined,
  };
}
