/**
 * Whether a name matches the endings the visitor ticked in the Extension menu (Any / All toggle): "any" means it is free in at least one
 * of them, "all" means it is free in every one. An ending with no result (not checked, or no registry service) is not counted as free,
 * so it blocks a match under "all" and is ignored under "any". No endings ticked: nothing matches. Used by the cards (what to mark)
 * and by the server (which names may fill the next batch).
 */
export type EndingResult = { ending: string; status: "available" | "taken" };
export type EndingMatchMode = "any" | "all";

export function matchesEndings(results: readonly EndingResult[], endings: readonly string[], mode: EndingMatchMode): boolean {
  if (endings.length === 0) return false;
  const free = endings.filter((e) => results.some((r) => r.ending === e && r.status === "available"));
  return mode === "all" ? free.length === endings.length : free.length > 0;
}
