import type { NameStyle } from "@/components/NameCard";
import { isEndingForm } from "@/lib/endings";
import type { Level, NameScores } from "@/lib/types";

/**
 * Pure rules for the name pool the AI returns (docs/03-PRD-humanized.md FR-GEN-5, FR-GEN-10, FR-DOM-8). No network, no AI: everything here can be
 * run on canned data.
 */

export const NAME_MIN = 2;
export const NAME_MAX = 24;
const REASON_MAX = 90;
const REASON_WORDS_MAX = 6; // each point on a card is at most six words (product owner, 2026-10-25)
const STYLES: readonly NameStyle[] = ["Descriptive", "Compound", "Blend", "Evocative", "Coined", "Twisted", "Regional"];

/** Lower case, "&" as "and", letters and digits only; null when nothing is left or it is too long for a domain (FR-DOM-8, FR-CARD-5). */
export function domainLabel(name: string): string | null {
  const label = ascii(name).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
  return label.length >= 1 && label.length <= 63 ? label : null;
}

export { isEndingForm };

function ascii(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// A small starting list. The PRD asks for a bundled list of about 1,000 well-known brands and a safety classifier (FR-GEN-5, FR-GEN-8); until that is built
// the prompt carries the brand and safety check and this list catches only the plainest cases.
const BLOCKED_WORDS = ["fuck", "shit", "bitch", "cunt", "nigg", "rape", "nazi", "porn", "sex"];
const KNOWN_BRANDS = ["google", "amazon", "apple", "microsoft", "facebook", "instagram", "whatsapp", "netflix", "tesla", "nike", "adidas", "starbucks", "tata", "reliance", "amul", "nykaa", "zomato", "swiggy", "flipkart", "paytm", "uber", "airbnb"];
// Reasons may not claim availability, trademark or legal safety (FR-GEN-8). "Suggests legal expertise" passes.
const CLAIMS = /\b(available|availability|trade ?mark(ed)?|legally safe|copyright|guarantee[ds]?|domain|\.com)\b/i;

export type Candidate = {
  name?: unknown;
  style?: unknown;
  reasons?: unknown;
  fit?: unknown;
  memorable?: unknown;
  easyToSay?: unknown;
  wordCommonality?: unknown;
  domainWords?: unknown;
};

export type GoodName = {
  name: string;
  style: NameStyle;
  reasons: [string, string, string];
  /** Other words a domain could be built from (prefix or suffix versions), lower case letters and digits, not the plain name. */
  domainWords: string[];
  scores: NameScores;
};

const level = (value: unknown): Level => {
  const n = Math.round(Number(value));
  return (n >= 3 ? 3 : n <= 1 ? 1 : 2) as Level;
};

export type FilterContext = {
  /** Domain labels already shown, on the shortlist or in the whole tab: a name is never suggested twice (case, accent and spacing insensitive). */
  avoid: ReadonlySet<string>;
  /** Regional names are allowed only for a local Indian business, when the chip is on, or when a note asks (FR-GEN-11). */
  allowRegional: boolean;
};

/** Keeps the candidates that pass FR-GEN-5, in the AI's own order (FR-GEN-6). An unknown look id gets the Appendix F.5 fallback. */
export function filterCandidates(candidates: readonly Candidate[], ctx: FilterContext): GoodName[] {
  const seen = new Set<string>(ctx.avoid);
  const kept: GoodName[] = [];
  for (const c of candidates) {
    if (typeof c.name !== "string") continue;
    const name = c.name.trim().replace(/\s+/g, " ");
    if (name.length < NAME_MIN || name.length > NAME_MAX) continue;
    if (!/^[A-Za-z0-9 &'.-]+$/.test(ascii(name))) continue; // Latin letters only (FR-GEN-12)
    const label = domainLabel(name);
    if (!label || label.length < NAME_MIN || seen.has(label)) continue;
    if (BLOCKED_WORDS.some((w) => label.includes(w)) || KNOWN_BRANDS.includes(label)) continue;
    const style = STYLES.find((s) => s === c.style);
    if (!style || (style === "Regional" && !ctx.allowRegional)) continue;
    if (!Array.isArray(c.reasons) || c.reasons.length !== 3) continue;
    const reasons = c.reasons.map((r) => (typeof r === "string" ? r.trim() : ""));
    if (reasons.some((r) => r.length === 0 || r.length > REASON_MAX || r.split(/\s+/).length > REASON_WORDS_MAX || CLAIMS.test(r))) continue;
    const domainWords = (Array.isArray(c.domainWords) ? c.domainWords : [])
      .filter((w): w is string => typeof w === "string")
      .map((w) => domainLabel(w))
      .filter((w): w is string => w !== null && w !== label && w.length >= 3 && w.length <= 40)
      .filter((w, i, all) => all.indexOf(w) === i)
      .slice(0, 3);
    const commonality = ["Low", "Medium", "High"].find((x) => x === c.wordCommonality) as NameScores["wordCommonality"];
    seen.add(label);
    kept.push({
      name,
      style,
      reasons: reasons as [string, string, string],
      domainWords,
      scores: { easyToSay: level(c.easyToSay), fit: level(c.fit), memorable: level(c.memorable), wordCommonality: commonality },
    });
  }
  return kept;
}

/**
 * Picks the three names to show from the filtered pool, keeping the AI's order (FR-GEN-1, FR-GEN-10). With style chips on, only those styles are
 * used; batch 1 shows three different styles; no batch shows three of the same style unless one style was asked for; Twisted is at most one;
 * the three looks differ where the pool allows (Appendix F.2 rule 4). Returns fewer than three when the pool cannot fill them.
 */
export function pickThree(pool: readonly GoodName[], opts: { styles: readonly string[]; batchNumber: number }): GoodName[] {
  const allowed = opts.styles.length > 0 ? pool.filter((g) => opts.styles.includes(g.style)) : [...pool];
  const oneStyleOnly = opts.styles.length === 1;
  const picked: GoodName[] = [];
  const fits = (g: GoodName, rules: { newStyle: boolean }) => {
    if (picked.includes(g)) return false;
    if (!oneStyleOnly && g.style === "Twisted" && picked.some((p) => p.style === "Twisted")) return false;
    if (!oneStyleOnly && rules.newStyle && picked.some((p) => p.style === g.style)) return false;
    return true;
  };
  // Strictest first, then relax: different styles (always on batch 1), then anything that is allowed.
  for (const rules of [{ newStyle: true }, { newStyle: opts.batchNumber === 1 }, { newStyle: false }]) {
    for (const g of allowed) if (picked.length < 3 && fits(g, rules)) picked.push(g);
  }
  // Three of one style in a mixed batch is avoided when anything else is left (FR-GEN-10).
  return picked.slice(0, 3);
}
