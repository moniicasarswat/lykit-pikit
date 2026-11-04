import type { FilterState } from "@/components/FiltersBar";

/**
 * An answer to a question screen updates the matching filter (docs/progress.md, 2026-10-27; the other way round from docs/03-PRD-humanized.md FR-NOTE-7,
 * where a filter updates the answer): the Scope answer sets the business region (B1), the Naming answer the style chips (A1), the Sound
 * answer the name length (A5) and the exact-match domain answer the Extension endings (A2). Every other question changes no filter.
 * The most recent input wins, so the answer replaces what the filter held for that part. Returns the same object when nothing changes.
 *
 * Choices of the product owner's reading, to confirm: the style chips for the Naming cards ("Invented" is Coined, "Lexical" is spelling play, so Blend and
 * Twisted; "Founder or origin" has no style chip); short means 2 to 7 letters (1 to 2 syllables), rhythmic 8 to 24; only "Dealbreaker" asks for .com.
 */

const STYLE_OF_NAMING: Record<string, string[]> = {
  desc: ["Descriptive"],
  eve: ["Evocative"],
  inv: ["Coined"],
  lex: ["Blend", "Twisted"],
  fnd: [],
};

const SHORT_LENGTH: [number, number] = [2, 7];
const RHYTHMIC_LENGTH: [number, number] = [8, 24];

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function filtersFromAnswer(questionId: number, answer: unknown, filters: FilterState): FilterState {
  if (answer === null || answer === undefined) return filters;

  if (questionId === 2) {
    // Scope: a country sets the region; worldwide clears it (no region limit).
    const a = answer as { scope?: string; country?: string };
    const regions = a.scope === "country" && a.country ? [a.country] : a.scope === "world" ? [] : filters.regions;
    return sameList(regions, filters.regions) ? filters : { ...filters, regions };
  }

  if (questionId === 6) {
    // Naming: the picked cards (in their order) set the style chips.
    const picked = Array.isArray(answer) ? (answer as string[]) : [];
    const styles = [...new Set(picked.flatMap((k) => STYLE_OF_NAMING[k] ?? []))];
    return styles.length === 0 || sameList(styles, filters.styles) ? filters : { ...filters, styles };
  }

  if (questionId === 10) {
    // Sound: the length card sets the length filter; "No preference" clears it.
    const key = (answer as { length?: string }).length;
    const length = key === "short" ? SHORT_LENGTH : key === "rhythmic" ? RHYTHMIC_LENGTH : key === "any" ? null : filters.length;
    const same = length === filters.length || (length && filters.length && length[0] === filters.length[0] && length[1] === filters.length[1]);
    return same ? filters : { ...filters, length };
  }

  if (questionId === 11) {
    // Exact-match domain: a dealbreaker means the .com must be free; the other two answers leave the endings as they are.
    if (answer !== "dealbreaker") return filters;
    return sameList(filters.endings, [".com"]) && filters.endingMatch === "all" ? filters : { ...filters, endings: [".com"], endingMatch: "all" };
  }

  return filters;
}
