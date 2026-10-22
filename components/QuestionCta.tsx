"use client";

import { useState } from "react";

type QuestionCtaProps = {
  onMore?: () => void;
  onContinue?: () => void;
  className?: string;
};

type Zone = "more" | "continue" | null;

// Widths in px. "More" opens to "More questions please!" inside the same pill: it needs 206px, the pill is 282px, so it fits and "Continue" slides right and is partly clipped.
const MORE_SHORT = 76;
const MORE_OPEN = 206;
const TOTAL = 282;
const CONTINUE = TOTAL - MORE_SHORT; // 206
// While "More" is open "Continue" does not only slide right, it also gets narrower (the entry screen's "Generate names" goes from 303px to 196px, the same ratio), so it reads as squeezed out, not just covered.
const CONTINUE_OPEN = 134;
const HEIGHT = 52;

/**
 * The two-in-one button of the question screen (the same idea as the entry screen's SplitCtaButton and the
 * suggestions page's LoadMoreCta, but with the entry screen's behaviour: the pill does not grow), shown once every match-up is answered: a Secondary "More" next to a Primary
 * "Continue". Hovering or focusing "More" opens it into "More questions please!" and makes room for "Continue"
 * beside it. Type and corners follow the question screen's button (Baloo 2 Bold 18px on the Primary, 20px corners).
 */
export function QuestionCta({ onMore, onContinue, className = "" }: QuestionCtaProps) {
  const [hover, setHover] = useState<Zone>(null);
  const [pressed, setPressed] = useState(false);
  const more = hover === "more";
  const cont = hover === "continue";
  // The pill keeps one width. When "More" opens, "Continue" is pushed to the right and the pill clips it (as in the entry screen).
  const total = TOTAL;

  return (
    <div className={"namegame-cta-in relative max-w-full " + className} style={{ width: total, height: HEIGHT }}>
      {/* The Primary shadow lives out here: the pill below clips whatever sticks out of it. It follows the visible part of "Continue". */}
      <div
        aria-hidden="true"
        className={
          "pointer-events-none absolute top-0 rounded-[20px] transition-[left,width,box-shadow] duration-300 ease-out " +
          (pressed ? "shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)]" : "shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]")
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
          onClick={onMore}
          // The full name is always on offer to screen readers, even while the button is short.
          aria-label="More questions please"
          onMouseEnter={() => setHover("more")}
          onFocus={() => setHover("more")}
          onBlur={() => setHover(null)}
          className="flex shrink-0 items-center overflow-hidden whitespace-nowrap bg-white pl-5 text-base font-medium leading-6 text-[var(--namegame-accent-dark)] outline-none transition-[width,padding,background-color] duration-300 ease-out active:bg-[rgba(143,154,52,0.28)]"
          style={{ width: more ? MORE_OPEN : MORE_SHORT, paddingRight: more ? 17 : 8 }}
        >
          <span>More</span>
          <span
            aria-hidden="true"
            className={"overflow-hidden transition-[max-width,opacity] duration-300 ease-out " + (more ? "max-w-[200px] opacity-100" : "max-w-0 opacity-0")}
          >
            &nbsp;questions please!
          </span>
        </button>

        <button
          type="button"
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
            (pressed ? "translate-y-[2px] scale-[0.985] " : "") +
            (cont ? "bg-[var(--namegame-accent-dark)]" : "bg-[var(--namegame-accent)]")
          }
          style={{ width: more ? CONTINUE_OPEN : CONTINUE }}
        >
          Continue
        </button>

        {/* The pill's edge is an inset shadow (1.5px, like the Secondary button), above "More" and below "Continue". */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_0_1.5px_var(--namegame-accent)]" />
      </div>
    </div>
  );
}
