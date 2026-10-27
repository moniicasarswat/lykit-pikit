import { matchesEndings, type EndingMatchMode } from "@/lib/domainMatch";
import { checkDomains } from "@/lib/server/rdap";
import { domainLabel, pickThree, type GoodName } from "@/lib/server/rules";

/**
 * The domain rule for a batch (product owner, 2026-10-25). Candidates come from Gemini in its own order. For each, the plain name is checked for the
 * asked endings (the free registry lookups; the cards reuse these answers through the same cache). A name matches under "any" when it is free in at
 * least one ending, under "all" when it is free in every one. If fewer than three match, the prefix and suffix versions Gemini proposed for the other
 * names are tried (name Hyphen, domain letshyphen), and a version that matches becomes the name's domain word. If still fewer than three match, the
 * batch is filled with the names that have the most endings free and the caller says so (note "few-matches").
 */
const LOOKUP_BUDGET = 60; // lookups per batch (a name checked for three endings is three)
const TIME_BUDGET_MS = 12_000;
const AT_A_TIME = 3;
const ENOUGH = 5; // matches to choose a mix of styles from

export type Chosen = GoodName & {
  /** The word the domain is built from when it is a version of the name. */
  domainWord?: string;
  matched: boolean;
  freeCount: number;
};

type Check = { freeCount: number; matched: boolean };

export async function chooseDomains(candidates: readonly GoodName[], endings: readonly string[], mode: EndingMatchMode): Promise<Chosen[]> {
  const deadline = Date.now() + TIME_BUDGET_MS;
  let lookups = 0;
  const canLook = () => lookups + endings.length <= LOOKUP_BUDGET && Date.now() < deadline;
  const look = async (word: string): Promise<Check> => {
    lookups += endings.length;
    const answers = await checkDomains(word, endings);
    return { freeCount: answers.filter((a) => a.status === "available").length, matched: matchesEndings(answers, endings, mode) };
  };

  const chosen: Chosen[] = candidates.map((c) => ({ ...c, matched: false, freeCount: 0 }));
  const tried = new Set<number>();

  // Pass 1: the plain names, in Gemini's order.
  for (let i = 0; i < chosen.length && chosen.filter((c) => c.matched).length < ENOUGH && canLook(); i += AT_A_TIME) {
    const slice = chosen.slice(i, i + AT_A_TIME);
    const checks = await Promise.all(slice.map((c) => look(domainLabel(c.name) ?? c.name)));
    slice.forEach((c, j) => {
      Object.assign(c, checks[j]);
      tried.add(i + j);
    });
  }

  // Pass 2: the prefix and suffix versions of the names that did not match, until three match.
  if (chosen.filter((c) => c.matched).length < 3) {
    for (let i = 0; i < chosen.length && chosen.filter((c) => c.matched).length < 3; i++) {
      const c = chosen[i];
      if (c.matched || !tried.has(i)) continue;
      for (const word of c.domainWords) {
        if (!canLook()) break;
        const check = await look(word);
        if (check.matched || check.freeCount > c.freeCount) {
          Object.assign(c, check);
          c.domainWord = word;
        }
        if (check.matched) break;
      }
    }
  }
  return chosen;
}

/**
 * Picks the three names to show from the checked pool: the matches first (kept to a mix of styles by pickThree), then, if there are fewer than three,
 * the names with the most endings free. The note says a filler was needed, so the screen can ask the visitor to switch for better availability.
 */
export function assemble(pool: readonly Chosen[], opts: { styles: readonly string[]; batchNumber: number }): { three: Chosen[]; note?: "few-matches" } {
  const matches = pool.filter((c) => c.matched);
  if (matches.length >= 3) return { three: pickThree(matches, opts) as Chosen[] };
  const fillers = pool.filter((c) => !c.matched).sort((a, b) => b.freeCount - a.freeCount);
  const three: Chosen[] = [...matches];
  for (const f of pickThree(fillers, { ...opts, batchNumber: 2 }) as Chosen[]) {
    if (three.length < 3) three.push(f);
  }
  return { three, note: "few-matches" };
}
