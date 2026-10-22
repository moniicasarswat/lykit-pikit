import { domainBase } from "@/lib/mock/domains";
import type { Level, Scores } from "@/lib/types";

/**
 * MADE-UP quality pointers. The scoring rules and the AI fit score (PRD section 7) are not built. The six sample
 * names keep the values from the Figma frames; every other name, including one the user types in, gets a fixed guess
 * from its text, so the first name added already shows all five pointers.
 */

const lengthText = (name: string) => {
  const chars = name.replace(/\s/g, "").length;
  return `${chars} · ${chars <= 6 ? "Short" : chars <= 10 ? "Medium" : "Long"}`;
};

const KNOWN: Record<string, Omit<Scores, "length">> = {
  milletly: { easyToSay: 3, fit: 3, memorable: 3, wordCommonality: "Low" },
  crumbaya: { easyToSay: 3, fit: 2, memorable: 2, wordCommonality: "Low" },
  bajraandco: { easyToSay: 2, fit: 3, memorable: 2, wordCommonality: "Medium" },
  brightloom: { easyToSay: 3, fit: 2, memorable: 3, wordCommonality: "High" },
  tandoora: { easyToSay: 2, fit: 1, memorable: 2, wordCommonality: "Low" },
  hearthandhand: { easyToSay: 3, fit: 2, memorable: 1, wordCommonality: "High" },
};

const hash = (text: string, salt: number) => {
  let sum = salt;
  for (const ch of text) sum = (sum * 31 + ch.charCodeAt(0)) % 100003;
  return sum;
};
const level = (text: string, salt: number): Level => ((hash(text, salt) % 3) + 1) as Level;
const WORD_BANDS = ["Low", "Medium", "High"];

export function mockScores(name: string): Scores {
  const base = domainBase(name);
  const known = KNOWN[base];
  if (known) return { ...known, length: lengthText(name) };
  return {
    easyToSay: level(base, 3),
    fit: level(base, 7),
    memorable: level(base, 11),
    length: lengthText(name),
    wordCommonality: WORD_BANDS[hash(base, 13) % 3],
  };
}
