import type { ReactNode } from "react";

import type { FilterState } from "@/components/FiltersBar";

import { QuestionAudience, FIGMA_SAMPLE_AUDIENCE } from "@/components/QuestionAudience";
import { QuestionCocktail } from "@/components/QuestionCocktail";
import { QuestionCompetitor } from "@/components/QuestionCompetitor";
import { QuestionDomain } from "@/components/QuestionDomain";
import { QuestionFeelings } from "@/components/QuestionFeelings";
import { QuestionFuture } from "@/components/QuestionFuture";
import { QuestionNaming } from "@/components/QuestionNaming";
import { FIGMA_SAMPLE_ANSWERS, QuestionOverlay } from "@/components/QuestionOverlay";
import { QuestionParty } from "@/components/QuestionParty";
import { QuestionScope } from "@/components/QuestionScope";
import { QuestionSound } from "@/components/QuestionSound";

/**
 * The question set (PRD Appendix A, FR-Q-9: the questions are listed in one place). The question gate and the review
 * page (/questions) both read this list, so a screen is registered once. `render` draws the screen with the two
 * handlers every screen has: Continue (answer given, go on) and More ("ask more questions please"). With `review` set, the
 * screens that have a sample state in Figma start from it.
 *
 * The questions are in three categories by the information they extract, and each is numbered inside its category:
 * A about the name itself (A1 to A5), B about the business and its market (B1 to B3), C about the brand's personality
 * and feeling (C1 to C3). (Rotated on 2026-10-27: the name questions were C, the business questions A, the brand
 * questions B; the turns still go A, B, C, so the name questions now come first.) `id` is the number the questions had
 * before the categories (and the key of the stored answers, so it never changes); `label` is the number the product owner sees.
 */

export type QuestionCategory = "A" | "B" | "C";
export const CATEGORIES: QuestionCategory[] = ["A", "B", "C"];

export type QuestionHandlers = { onContinue: (answer: unknown) => void; onMore: (answer: unknown) => void; review?: boolean };

export type QuestionEntry = {
  /** The key of the stored answer (the question's number before the categories). */
  id: number;
  category: QuestionCategory;
  /** 1 inside the category: the top priority is 1. */
  rank: number;
  /** A1, A2... as shown to the product owner. */
  label: string;
  /** The one word shown in the review page's bar. */
  word: string;
  /** The full question, for the tooltip and screen readers. */
  question: string;
  render: (h: QuestionHandlers) => ReactNode;
};

const entry = (id: number, category: QuestionCategory, rank: number, word: string, question: string, render: QuestionEntry["render"]): QuestionEntry => ({
  id,
  category,
  rank,
  label: category + rank,
  word,
  question,
  render,
});

// In the order of the categories: A1 to A5, B1 to B3, C1 to C3. Inside a category the order is the priority.
export const QUESTIONS: QuestionEntry[] = [
  entry(6, "A", 1, "Naming", "Which naming styles?", (h) => <QuestionNaming key="q6" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(11, "A", 2, "Domain", "Exact-match domain", (h) => <QuestionDomain key="q11" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(7, "A", 3, "Rivals", "Compared to competitors", (h) => <QuestionCompetitor key="q7" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(8, "A", 4, "Cocktail", "Cocktail party test", (h) => <QuestionCocktail key="q8" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(10, "A", 5, "Sound", "Sound and naming rules", (h) => <QuestionSound key="q10" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(2, "B", 1, "Scope", "Where will your business play?", (h) => <QuestionScope key="q2" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(3, "B", 2, "Audience", "Who is your primary audience?", (h) => (
    <QuestionAudience key="q3" initialPicked={h.review ? FIGMA_SAMPLE_AUDIENCE : undefined} onContinue={h.onContinue} onMore={h.onMore} />
  )),
  entry(5, "B", 3, "Future", "Your business in 5 years", (h) => <QuestionFuture key="q5" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(1, "C", 1, "Brand", "Where does your brand sit?", (h) => (
    <QuestionOverlay key="q1" initialAnswers={h.review ? FIGMA_SAMPLE_ANSWERS : undefined} onContinue={h.onContinue} onMore={h.onMore} />
  )),
  entry(4, "C", 2, "Party", "A person at a party", (h) => <QuestionParty key="q4" onContinue={h.onContinue} onMore={h.onMore} />),
  entry(9, "C", 3, "Feelings", "Emotional aftertaste", (h) => <QuestionFeelings key="q9" onContinue={h.onContinue} onMore={h.onMore} />),
];

export const questionById = (id: number) => QUESTIONS.find((q) => q.id === id);

/** What the choice of the next question needs from a session. */
export type QuestionState = {
  answers: Record<number, unknown>;
  filters: Pick<FilterState, "regions" | "styles" | "endings" | "length">;
  /** The category of the question the gate asked last, or null before the first. */
  lastCategory: QuestionCategory | null;
};

/**
 * The questions already answered by something other than the gate (the "shifted" ones): a filter changed away from its
 * default answers its question (the business region filter answers B1, naming style chips A1, the name length filter A5, the
 * extension filter A2; docs/01-user-flow.md section 7 and the skill namegame-generation-rules). A shifted question is
 * asked only when no other question is left. The description and the suggestion notes can shift questions too, but their
 * analysis is not built, so only the filters do for now. Returns the ids of the shifted questions.
 */
export function shiftedQuestions(state: Pick<QuestionState, "filters">): Set<number> {
  const f = state.filters;
  const out = new Set<number>();
  if (f.regions.length > 0) out.add(2);
  if (f.styles.length > 0) out.add(6);
  if (f.length !== null) out.add(10);
  if (f.endings.length > 0) out.add(11);
  return out;
}

/**
 * The next question to ask, or null when none is left (the gate is skipped, user flow A3).
 * One question per turn, in turns by category: A, then B, then C, then A again, and so on, starting after the category that was
 * asked last. In each turn the category's top-priority question (rank 1 first) is asked. A category with nothing to ask is
 * skipped. Shifted questions are not asked while any other unanswered question is left, in any category; once none is
 * left, they are asked the same way, in their original order.
 */
export function pickNextQuestion(state: QuestionState): QuestionEntry | null {
  const shifted = shiftedQuestions(state);
  const open = QUESTIONS.filter((q) => !(q.id in state.answers));
  const normal = open.filter((q) => !shifted.has(q.id));
  const pool = normal.length > 0 ? normal : open;
  if (pool.length === 0) return null;
  const after = state.lastCategory ? CATEGORIES.indexOf(state.lastCategory) : -1;
  for (let i = 1; i <= CATEGORIES.length; i++) {
    const category = CATEGORIES[(after + i) % CATEGORIES.length];
    const first = pool.filter((q) => q.category === category).sort((a, b) => a.rank - b.rank)[0];
    if (first) return first;
  }
  return null;
}
