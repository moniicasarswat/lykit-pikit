"use client";

import { createContext, useContext, useState } from "react";

import { LoadingBar } from "@/components/CtaButton";

/** Which side of the pill is waiting for something. */
export type QuestionCtaLoading = "continue" | "more";

/**
 * Lets a page say that the answer just given is being worked on (the batch is being made) without passing a prop through
 * every question screen: the pill of the screen shown inside reads it. `null` means nothing is loading.
 */
export const QuestionLoadingContext = createContext<QuestionCtaLoading | null>(null);

/**
 * True when the question shown is the last one of this overlay (at most two questions are asked at a time, or no question is
 * left to ask): the pill is then a single "Continue" button, with no "Ask more".
 */
export const QuestionLimitContext = createContext(false);

type QuestionCtaProps = {
  onMore?: () => void;
  onContinue?: () => void;
  /** Loading state: the side that was pressed is disabled (faded, no shadow) and shows the travelling wavy bar; the other side stays live. `true` means "Continue". Without it the pill follows QuestionLoadingContext. */
  loading?: boolean | QuestionCtaLoading;
  className?: string;
};

type Zone = "more" | "continue" | null;

// Widths in px. "Ask more" opens to "Ask more questions please!" inside the same pill: it needs 248px (20px before the text, 211px of text, 17px after), the pill is 328px, so it fits and "Continue" slides right and a 76px edge of it stays in view (as before).
const MORE_SHORT = 104;
const MORE_OPEN = 252;
const TOTAL = 328;
const CONTINUE = TOTAL - MORE_SHORT; // 224
// While "More" is open "Continue" does not only slide right, it also gets narrower (the entry screen's "Generate names" goes from 303px to 196px, the same ratio), so it reads as squeezed out, not just covered.
const CONTINUE_OPEN = 134;
const HEIGHT = 52;

/**
 * The two-in-one button of the question screen (the same idea as the entry screen's SplitCtaButton and the
 * suggestions page's LoadMoreCta, but with the entry screen's behaviour: the pill does not grow), shown once every match-up is answered: a Secondary "Ask more" next to a Primary
 * "Continue". Hovering or focusing "Ask more" opens it into "Ask more questions please!" and makes room for "Continue"
 * beside it. Type and corners follow the question screen's button (Baloo 2 Bold 18px on the Primary, 20px corners).
 */
export function QuestionCta({ onMore, onContinue, loading, className = "" }: QuestionCtaProps) {
  const [hover, setHover] = useState<Zone>(null);
  const [pressed, setPressed] = useState(false);
  const fromContext = useContext(QuestionLoadingContext);
  const lastOne = useContext(QuestionLimitContext);
  const loadingSide: QuestionCtaLoading | null = loading === true ? "continue" : loading || fromContext || null;
  const moreLoading = loadingSide === "more";
  const contLoading = loadingSide === "continue";
  const more = hover === "more" && !moreLoading;
  const cont = hover === "continue" && !contLoading;
  // The pill keeps one width. When "More" opens, "Continue" is pushed to the right and the pill clips it (as in the entry screen).
  const total = TOTAL;

  // The last question of the overlay: one normal button, "Continue", the size and look of the Continue half of the pill.
  if (lastOne) {
    return (
      <div className={"namegame-cta-in relative max-w-full " + className} style={{ width: CONTINUE, height: HEIGHT }} aria-busy={contLoading || undefined}>
        <button
          type="button"
          disabled={contLoading}
          onClick={onContinue}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setPressed(true)}
          onKeyUp={() => setPressed(false)}
          className={
            "flex h-full w-full items-center justify-center whitespace-nowrap rounded-[20px] font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white outline-none transition-[background-color,box-shadow,transform] duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)] hover:bg-[var(--namegame-accent-dark)] active:bg-[var(--namegame-accent-dark)] " +
            (contLoading ? "bg-[var(--namegame-accent)] opacity-50 " : "bg-[var(--namegame-accent)] ") +
            (contLoading ? "shadow-none " : pressed ? "translate-y-[2px] scale-[0.985] shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)]" : "shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]")
          }
        >
          {contLoading ? (
            <span className="relative block h-full w-full">
              <span className="invisible">Continue</span>
              <LoadingBar inset="inset-x-7" />
            </span>
          ) : (
            "Continue"
          )}
        </button>
      </div>
    );
  }

  return (
    <div className={"namegame-cta-in relative max-w-full " + className} style={{ width: total, height: HEIGHT }} aria-busy={loadingSide !== null || undefined}>
      {/* The Primary shadow lives out here: the pill below clips whatever sticks out of it. It follows the visible part of "Continue". */}
      <div
        aria-hidden="true"
        className={
          "pointer-events-none absolute top-0 rounded-[20px] transition-[left,width,box-shadow] duration-300 ease-out " +
          (contLoading ? "shadow-none" : pressed ? "shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)]" : "shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]")
        }
        style={{ height: HEIGHT, left: more ? MORE_OPEN : MORE_SHORT, width: more ? total - MORE_OPEN : CONTINUE }}
      />
      <div
        role="group"
        aria-label="Continue or answer more questions"
        onMouseLeave={() => {
          setHover(null);
          setPressed(false);
        }}
        className="relative flex w-full overflow-hidden rounded-[20px] bg-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[color:var(--namegame-accent)]"
        style={{ height: HEIGHT }}
      >
        <button
          type="button"
          disabled={moreLoading}
          onClick={onMore}
          // The full name is always on offer to screen readers, even while the button is short.
          aria-label="Ask more questions please"
          onMouseEnter={() => setHover("more")}
          onFocus={() => setHover("more")}
          onBlur={() => setHover(null)}
          className={
            (moreLoading ? "relative opacity-50 " : "") +
            "flex shrink-0 items-center overflow-hidden whitespace-nowrap bg-white pl-5 text-base font-medium leading-6 text-[var(--namegame-accent-dark)] outline-none transition-[width,padding,background-color] duration-300 ease-out active:bg-[rgba(143,154,52,0.28)]"
          }
          style={{ width: more ? MORE_OPEN : MORE_SHORT, paddingRight: more ? 17 : 8 }}
        >
          <span className={moreLoading ? "invisible" : undefined}>Ask more</span>
          {moreLoading && <LoadingBar inset="inset-x-4" />}
          <span
            aria-hidden="true"
            className={"overflow-hidden transition-[max-width,opacity] duration-300 ease-out " + (more ? "max-w-[200px] opacity-100" : "max-w-0 opacity-0")}
          >
            &nbsp;questions please!
          </span>
        </button>

        <button
          type="button"
          disabled={contLoading}
          onClick={onContinue}
          onMouseEnter={() => setHover("continue")}
          onFocus={() => setHover("continue")}
          onBlur={() => {
            setHover(null);
            setPressed(false);
          }}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setPressed(true)}
          onKeyUp={() => setPressed(false)}
          className={
            "relative z-[1] flex shrink-0 items-center justify-center whitespace-nowrap rounded-[20px] font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white outline-none transition-[width,background-color,box-shadow,transform] duration-300 ease-out active:bg-[var(--namegame-accent-dark)] " +
            (contLoading ? "!bg-[#C7CC99] " : "") +
            (pressed ? "translate-y-[2px] scale-[0.985] " : "") +
            (cont ? "bg-[var(--namegame-accent-dark)]" : "bg-[var(--namegame-accent)]")
          }
          style={{ width: more ? CONTINUE_OPEN : CONTINUE }}
        >
          {contLoading ? (
            <>
              <span className="invisible">Continue</span>
              <LoadingBar inset="inset-x-7" />
            </>
          ) : (
            "Continue"
          )}
        </button>

        {/* The pill's edge is an inset shadow (1.5px, like the Secondary button), above "More" and below "Continue". */}
        <span
          aria-hidden="true"
          // A disabled side must not keep an enabled-looking edge: it fades with the "Ask more" side; a disabled "Continue" is a solid pale olive that covers the edge under it.
          className={"pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_0_1.5px_var(--namegame-accent)] transition-opacity duration-300 " + (moreLoading ? "opacity-50" : "")}
        />
      </div>
    </div>
  );
}
