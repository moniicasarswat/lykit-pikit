import type { ReactNode } from "react";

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
 * handlers every screen has: Continue (answer given, go on) and More ("more questions please"). With `review` set, the
 * screens that have a sample state in Figma start from it.
 */

export type QuestionHandlers = { onContinue: (answer: unknown) => void; onMore: (answer: unknown) => void; review?: boolean };

export type QuestionEntry = {
  id: number;
  /** The one word shown in the review page's bar. */
  word: string;
  /** The full question, for the tooltip and screen readers. */
  label: string;
  render: (h: QuestionHandlers) => ReactNode;
};

export const QUESTIONS: QuestionEntry[] = [
  {
    id: 1, word: "Brand", label: "1 · Where does your brand sit?",
    render: (h) => <QuestionOverlay key="q1" initialAnswers={h.review ? FIGMA_SAMPLE_ANSWERS : undefined} onContinue={h.onContinue} onMore={h.onMore} />,
  },
  { id: 2, word: "Scope", label: "2 · Where will your business play?", render: (h) => <QuestionScope key="q2" onContinue={h.onContinue} onMore={h.onMore} /> },
  {
    id: 3, word: "Audience", label: "3 · Who is your primary audience?",
    render: (h) => <QuestionAudience key="q3" initialPicked={h.review ? FIGMA_SAMPLE_AUDIENCE : undefined} onContinue={h.onContinue} onMore={h.onMore} />,
  },
  { id: 4, word: "Party", label: "4 · A person at a party", render: (h) => <QuestionParty key="q4" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 5, word: "Future", label: "5 · Your business in 5 years", render: (h) => <QuestionFuture key="q5" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 6, word: "Naming", label: "6 · Which naming styles?", render: (h) => <QuestionNaming key="q6" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 7, word: "Rivals", label: "7 · Compared to competitors", render: (h) => <QuestionCompetitor key="q7" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 8, word: "Cocktail", label: "8 · Cocktail party test", render: (h) => <QuestionCocktail key="q8" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 9, word: "Feelings", label: "9 · Emotional aftertaste", render: (h) => <QuestionFeelings key="q9" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 10, word: "Sound", label: "10 · Sound and naming rules", render: (h) => <QuestionSound key="q10" onContinue={h.onContinue} onMore={h.onMore} /> },
  { id: 11, word: "Domain", label: "11 · Exact-match domain", render: (h) => <QuestionDomain key="q11" onContinue={h.onContinue} onMore={h.onMore} /> },
];

export const questionById = (id: number) => QUESTIONS.find((q) => q.id === id);

/**
 * The gate that waits when the visitor asks for the batch after `batchCount` (FR-Q-1): after batch 3, 6 and 9 a ranked
 * question (slot 1 to 3). After batch 12 comes the descriptive question ("Anything we're missing?"), whose screen is
 * only drawn in Figma and not built, so no gate is shown there yet. Returns the slot, or null.
 */
export function gateSlotAfter(batchCount: number): 1 | 2 | 3 | null {
  return batchCount === 3 ? 1 : batchCount === 6 ? 2 : batchCount === 9 ? 3 : null;
}

/** The next question with no stored answer, after question `afterId` (0 for the first). Null when every question is answered. */
export function nextUnanswered(answers: Record<number, unknown>, afterId = 0): number | null {
  const next = QUESTIONS.find((q) => q.id > afterId && !(q.id in answers));
  return next ? next.id : null;
}
