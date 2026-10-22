/**
 * A rough, MADE-UP check that a description is about something that needs a name (docs/03-PRD-humanized.md FR-DESC-9 and decision D18).
 * The real check is the AI's off-topic flag, read in the same call that reads the description (FR-ANA-1); until that exists this only catches
 * the plain cases: text with no real words (keyboard mashing, symbols, one letter repeated) and plain requests for something else than a name
 * ("write me a poem"). Everything else is accepted, so an unusual but real idea is never turned away.
 */
export const UNRELATED_MESSAGE = "Spill on your biz, product, or project. No side quests.";

const OTHER_REQUEST = /^(please\s+)?(write|compose|tell|sing|draw|translate|solve|explain|generate|make)\b.*\b(poem|poetry|song|story|essay|joke|homework|email|letter|code|script|lyrics|riddle)\b/i;

export function looksUnrelated(description: string): boolean {
  const text = description.trim().toLowerCase();
  if (OTHER_REQUEST.test(text)) return true;
  const words = text.match(/[a-z\u00C0-\u024F\u0900-\u097F]{2,}/g) ?? [];
  // a real word has a vowel and is not one letter repeated ("aaaaaa") or a run of consonants ("asdfgh")
  const real = words.filter((w) => /[aeiouyअ-औ\u093E-\u094C]/.test(w) && !/^(.)\1+$/.test(w) && !/[bcdfghjklmnpqrstvwxz]{5,}/.test(w));
  return real.length < 2;
}
