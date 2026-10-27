"use client";

import { useState } from "react";

import { QUESTIONS, questionById } from "@/lib/questions";

/**
 * The /questions review page: one switch to move between the question screens that have been built, each shown as in
 * the product (an overlay over the blurred suggestions screen). The switch is not part of the product. The screens are
 * listed once, in lib/questions.tsx, and the real flow's question gate uses the same list.
 */
export function QuestionsReview() {
  const [q, setQ] = useState(11);
  // "Ask more questions please!" asks the next question in the list straight away (it starts from its first state). After the last
  // one (C3) there is none left, so nothing happens.
  const more = () =>
    setQ((cur) => {
      const i = QUESTIONS.findIndex((x) => x.id === cur);
      return QUESTIONS[i + 1]?.id ?? cur;
    });
  const current = questionById(q);
  return (
    <>
      {/* key: switching starts the chosen question again from its first state */}
      {current?.render({ onContinue: () => {}, onMore: more, review: true })}
      <nav
        aria-label="Question screens (review only)"
        className="fixed right-3 top-1/2 z-[60] flex max-h-[calc(100vh-24px)] -translate-y-1/2 flex-col items-stretch gap-1 overflow-y-auto rounded-[22px] border border-[#BBC190] bg-white/90 p-1 shadow-[0_6px_18px_rgba(20,26,10,0.18)] backdrop-blur"
      >
        {QUESTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setQ(item.id)}
            aria-pressed={q === item.id}
            aria-label={item.label + " · " + item.question}
            title={item.label + " · " + item.question}
            className={
              "flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-2 pr-4 text-left font-[family-name:var(--font-inter)] text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--namegame-accent)] " +
              (q === item.id ? "bg-[var(--namegame-accent)] text-white" : "text-[#6B6F55] hover:bg-[#F1F3E6]")
            }
          >
            <span
              aria-hidden
              className={"flex h-5 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold " + (q === item.id ? "bg-white/25" : "bg-[#F1F3E6]")}
            >
              {item.label}
            </span>
            {item.word}
          </button>
        ))}
      </nav>
    </>
  );
}
