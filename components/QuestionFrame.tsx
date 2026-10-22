"use client";

import { useEffect, type ReactNode } from "react";

/**
 * The overlay every question screen sits in (FR-Q-4): the screen behind it is lightened (40%) and blurred (14px),
 * does not scroll and cannot be reached with the mouse, the keyboard or a screen reader while a question is open.
 * The page that shows a question marks the screen behind with id="question-underlay".
 */
export function QuestionFrame({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ backgroundColor: "rgba(238, 241, 244, 0.4)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
    >
      {children}
    </div>
  );
}
