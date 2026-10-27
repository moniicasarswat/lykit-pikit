/**
 * Domain ending rules shared by the server and the screens (product owner, 2026-10-25). Endings that have a registry lookup (RDAP) come first; the order
 * below is "most common first", and it decides which three are kept when more than three are asked for.
 */
export const COMMON_ENDINGS = [".com", ".in", ".ai", ".shop", ".app", ".org"] as const;
export const MAX_ENDINGS_ASKED = 3;

/** A typed ending such as ".com" or ".co.in". */
export const isEndingForm = (ending: string) => /^\.[a-z]{2,24}(\.[a-z]{2,24})?$/.test(ending);

const rank = (e: string) => {
  const i = (COMMON_ENDINGS as readonly string[]).indexOf(e);
  return i === -1 ? COMMON_ENDINGS.length : i;
};

/**
 * The endings to check, from a list that may be longer than three, has repeats or has typing slips: lower case, a missing dot added, only valid forms,
 * no repeats, and when more than three are left the three most common (the order of COMMON_ENDINGS, then the order given).
 */
export function normaliseEndings(list: readonly string[]): string[] {
  const seen: string[] = [];
  for (const raw of list) {
    const t = raw.trim().toLowerCase();
    const e = t && !t.startsWith(".") ? "." + t : t;
    if (isEndingForm(e) && !seen.includes(e)) seen.push(e);
  }
  if (seen.length <= MAX_ENDINGS_ASKED) return seen;
  return seen
    .map((e, i) => ({ e, i }))
    .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
    .slice(0, MAX_ENDINGS_ASKED)
    .map((x) => x.e);
}

/** What to check when nothing was asked and Gemini gave nothing usable: the two endings most businesses use, with .in first for India. */
export const defaultEndings = (country?: string): string[] => (country?.toUpperCase() === "IN" ? [".in", ".com"] : [".com", ".ai"]);
