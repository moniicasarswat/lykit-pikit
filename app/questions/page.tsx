import { QuestionsReview } from "@/components/QuestionsReview";
import { SuggestionsScreen } from "@/components/SuggestionsScreen";
import { demoSession } from "@/lib/session/demo";
import { SessionProvider } from "@/lib/session/SessionProvider";

/**
 * Review page for the question gate screens: each question screen the product owner picks in Figma is copied
 * here, shown as it appears in the product, over the suggestions screen (lightened and blurred behind it).
 * A small switch at the bottom moves between the questions built so far (question 11 is shown first).
 * Question 1 starts from the sample state in the Figma frame (three of five picked); question 2 starts empty;
 * question 3 starts from its Figma sample (Gen Z, Millennials and B2B picked); question 4 starts with nobody in the room; question 5 starts with nothing picked; question 6 starts with nothing picked (empty glass); question 7 starts at 3; question 8 starts with nothing picked; question 9 starts with nothing picked (Continue off until one is picked); question 10 starts with nothing picked and both rules off (Continue off until a length is picked); question 11 (shown first) starts with nothing picked (Continue off until one is picked).
 * The screen behind runs on a ready-made session that is never stored, so no search needs to be started first.
 */
export default function QuestionsPage() {
  return (
    <SessionProvider initialSession={demoSession()} persist={false}>
      {/* The screen behind is inert while a question is open. */}
      <div id="question-underlay" aria-hidden>
        <SuggestionsScreen underlayId={false} />
      </div>
      <QuestionsReview />
    </SessionProvider>
  );
}
