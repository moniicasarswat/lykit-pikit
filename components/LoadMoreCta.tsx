"use client";

import { useState } from "react";

import { CtaButton, LoadingBar } from "@/components/CtaButton";

type LoadMoreCtaProps = {
  onTellUs?: () => void;
  onLoadMore?: () => void;
  /** Loading state: "Load more" is disabled (faded, no shadow) and shows the travelling wavy bar; "Tell us" stays live. */
  loading?: boolean;
  /** Without "Tell us": a single, normal small primary button "Load more" (once the two questions of this batch have been asked). */
  single?: boolean;
  className?: string;
};

type Zone = "tell" | "load" | null;

// Widths in px. "Tell us" opens to the full line. Its label does not fit in the closed pill (212px), so the pill grows, but only as
// much as it must: "Load more" slides right, gets narrower (140px to 111px; the label then sits 20px from its left edge) and stays partly in view.
const TELL_SHORT = 72;
const TELL_OPEN = 258;
const LOAD = 140;
const LOAD_OPEN = 111; // the label is 71px wide, centred: 20px of margin on its left
const LOAD_VISIBLE_OPEN = 62; // the primary is clipped by the pill on the right: 62px of it stays in view
const HEIGHT = 36;

/**
 * The small version of the entry screen's two-in-one button (SplitCtaButton) for the suggestions page:
 * a Secondary "Tell us" next to a Primary "Load more". Hovering or focusing "Tell us" opens it into
 * "Tell us more about your business" and makes room for "Load more" beside it. Sizes follow the small CTAs
 * (Inter Medium 14px, 36px high, 12px corners). "Tell us" has no screen to open yet.
 */
export function LoadMoreCta({ onTellUs, onLoadMore, loading = false, single = false, className = "" }: LoadMoreCtaProps) {
  const [hover, setHover] = useState<Zone>(null);
  const [pressed, setPressed] = useState(false);
  const tell = hover === "tell";
  const load = hover === "load" && !loading;
  const total = tell ? TELL_OPEN + LOAD_VISIBLE_OPEN : TELL_SHORT + LOAD;

  if (single) {
    return (
      <CtaButton size="small" loading={loading} onClick={onLoadMore} className={className}>
        Load more
      </CtaButton>
    );
  }

  return (
    <div
      className={"relative transition-[width] duration-300 ease-out " + className}
      style={{ width: total, height: HEIGHT }}
    >
      {/* The Primary shadow lives out here: the pill below clips whatever sticks out of it. It follows the visible part of "Load more". */}
      <div
        aria-hidden="true"
        className={
          "pointer-events-none absolute top-0 rounded-xl transition-[left,width,box-shadow] duration-300 ease-out " +
          (loading
            ? "shadow-none"
            : pressed
              ? "shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)]"
              : "shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]")
        }
        style={{
          height: HEIGHT,
          left: tell ? TELL_OPEN : TELL_SHORT,
          width: tell ? LOAD_VISIBLE_OPEN : LOAD,
        }}
      />
      <div
        role="group"
        aria-label="Get more names"
        onMouseLeave={() => {
          setHover(null);
          setPressed(false);
        }}
        className="relative flex w-full overflow-hidden rounded-xl bg-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--namegame-accent)]"
        style={{ height: HEIGHT }}
      >
        <button
          type="button"
          disabled={loading}
          onClick={onTellUs}
          // The full name is always on offer to screen readers, even while the button is short.
          aria-label="Tell us more about your business"
          onMouseEnter={() => setHover("tell")}
          onFocus={() => setHover("tell")}
          onBlur={() => setHover(null)}
          className={
            "flex shrink-0 items-center overflow-hidden whitespace-nowrap bg-white pl-4 text-sm font-medium leading-5 outline-none transition-[width,padding,color,background-color] duration-300 ease-out active:bg-[rgba(143,154,52,0.28)] " + (tell ? "text-[var(--namegame-accent-dark)] " : "text-[var(--namegame-accent)] ") + (loading ? "opacity-50" : "")
          }
          style={{ width: tell ? TELL_OPEN : TELL_SHORT, paddingRight: tell ? 16 : 8 }}
        >
          <span>Tell us</span>
          <span
            aria-hidden="true"
            className={
              "overflow-hidden transition-[max-width,opacity] duration-300 ease-out " +
              (tell ? "max-w-[200px] opacity-100" : "max-w-0 opacity-0")
            }
          >
            &nbsp;more about your business
          </span>
        </button>

        <button
          type="button"
          disabled={loading}
          aria-busy={loading || undefined}
          onClick={onLoadMore}
          onMouseEnter={() => setHover("load")}
          onFocus={() => setHover("load")}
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
            "relative z-[1] flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium leading-5 text-white outline-none transition-[width,background-color,box-shadow,transform] duration-300 ease-out active:bg-[var(--namegame-accent-dark)] " +
            (loading ? "!bg-[#C7CC99] " : "") +
            (pressed ? "translate-y-[2px] scale-[0.985] " : "") +
            (load ? "bg-[var(--namegame-accent-dark)]" : "bg-[var(--namegame-accent)]")
          }
          style={{ width: tell ? LOAD_OPEN : LOAD }}
        >
          {loading ? (
            <>
              <span className="invisible">Load more</span>
              <LoadingBar inset="inset-x-5" />
            </>
          ) : (
            "Load more"
          )}
        </button>

        {/* The pill's edge is an inset shadow (1.5px, like the small Secondary), above "Tell us" and below "Load more". */}
        <span
          aria-hidden="true"
          // A disabled pill must not keep an enabled-looking edge: it fades with the "Tell us" side; a disabled "Load more" is a solid pale olive that covers the edge under it.
          className={"pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1.5px_var(--namegame-accent)] transition-opacity duration-300 " + (loading ? "opacity-50" : "")}
        />
      </div>
    </div>
  );
}
