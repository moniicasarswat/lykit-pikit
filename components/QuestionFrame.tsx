"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

/**
 * Set only when the visitor opened the question themselves ("Tell us more about your business" on the suggestions page): the frame then
 * shows a cross, and the cross (or Escape) calls this to close the question without answering. A question asked by a gate is not
 * given one, so it has no cross.
 */
export const QuestionCloseContext = createContext<(() => void) | null>(null);

/**
 * The overlay every question screen sits in (FR-Q-4): the screen behind it is lightened (40%) and blurred (14px),
 * does not scroll and cannot be reached with the mouse, the keyboard or a screen reader while a question is open.
 * The page that shows a question marks the screen behind with id="question-underlay".
 */
export function QuestionFrame({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  const onClose = useContext(QuestionCloseContext);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const under = document.getElementById("question-underlay");
    under?.setAttribute("inert", "");
    return () => {
      document.body.style.overflow = previous;
      under?.removeAttribute("inert");
    };
  }, []);

  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="fixed inset-0 z-50 overflow-y-auto"
        style={{ backgroundColor: "rgba(238, 241, 244, 0.4)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
      >
        {children}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close this question"
          className="fixed right-6 top-6 z-[60] flex h-10 w-10 items-center justify-center rounded-full border border-[#D5D9C3] bg-white text-[#141A0A] outline-none transition-colors hover:bg-[#F1F3E6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141A0A]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </>
  );
}
