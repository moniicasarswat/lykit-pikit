/**
 * The question screens' wording by question number (the keys of the stored answers, lib/questions.tsx) and how an answer is put into the prompt: one
 * line per answered question, the question and the answer data as stored. Gemini reads the line; there are no per-question wording rules yet
 * (docs/progress.md). A line is cut at 300 characters.
 */
export const QUESTION_TEXT: Record<number, string> = {
  1: "Where does your brand sit?",
  2: "Where will your business play?",
  3: "Who is your primary audience?",
  4: "A person at a party",
  5: "Your business in 5 years",
  6: "Which naming styles?",
  7: "Compared to competitors",
  8: "Cocktail party test",
  9: "Emotional aftertaste",
  10: "Sound and naming rules",
  11: "Exact-match domain",
};

export function renderAnswers(answers: Record<number, unknown> | undefined): string[] {
  if (!answers) return [];
  return Object.entries(answers)
    .filter(([, a]) => a !== null && a !== undefined)
    .map(([id, a]) => {
      let text = "";
      try {
        text = JSON.stringify(a) ?? "";
      } catch {
        text = "";
      }
      return `${QUESTION_TEXT[Number(id)] ?? "Question " + id}: ${text}`.slice(0, 300);
    });
}
