"use client";

import { useState } from "react";

import { LoadingBar } from "@/components/CtaButton";

export type SplitCtaState = "default" | "analyze-hovered" | "generate-hovered" | "loading" | "analyze-loading";
type Zone = "analyze" | "generate" | null;
/** Which side of the pill is loading. */
export type SplitCtaLoading = "generate" | "analyze";

type SplitCtaButtonProps = {
  onAnalyze?: () => void;
  onGenerate?: () => void;
  /**
   * Pins the button to one state, for showing all three side by side (the demo page).
   * Leave it out in the product: hover and keyboard focus drive it.
   */
  previewState?: SplitCtaState;
  /**
   * Loading state. `"generate"` (or `true`): "Generate names" is disabled and shows the travelling wavy bar in white; "Analyze" stays live.
   * `"analyze"`: "Analyze" is disabled and shows the bar in olive; "Generate names" stays live.
   */
  loading?: boolean | SplitCtaLoading;
  /** With `loading`: also disables the other side (faded, not clickable), for a screen where it must not be pressed meanwhile. */
  lockOther?: boolean;
  className?: string;
};

const PREVIEW_ZONE: Record<SplitCtaState, Zone> = {
  default: null,
  "analyze-hovered": "analyze",
  "generate-hovered": "generate",
  loading: null,
  "analyze-loading": null,
};

/**
 * Two buttons in one pill, from the Figma frames in node 42:260 (default and hovering
 * "Analyze") and node 42:261 (hovering "Generate names").
 *
 * Default: a short "Analyze" next to a wide olive "Generate names".
 * Hovering "Analyze": it grows into "Analyze names I already have in mind" and pushes
 * "Generate names" out to the right, where the pill clips it.
 * Hovering "Generate names": the layout stays and the olive button turns the darker olive
 * `#7F892E`; its shadow does not change. Pressing it sinks the button 2px and shrinks it a touch (scale 0.985) while the shadow flattens.
 *
 * Keyboard focus on "Analyze" opens it the same way hover does.
 */
export function SplitCtaButton({ onAnalyze, onGenerate, previewState, loading = false, lockOther = false, className = "" }: SplitCtaButtonProps) {
  const [hover, setHover] = useState<Zone>(null);
  const [pressed, setPressed] = useState(false);
  const loadingSide: SplitCtaLoading | null = previewState
    ? previewState === "loading"
      ? "generate"
      : previewState === "analyze-loading"
        ? "analyze"
        : null
    : loading === true || loading === "generate"
      ? "generate"
      : loading === "analyze"
        ? "analyze"
        : null;
  const isLoading = loadingSide !== null;
  // The side that loads is disabled (faded, no shadow, no hover or press); the other side stays live.
  const analyzeLoading = loadingSide === "analyze";
  const generateLoading = loadingSide === "generate";
  const analyzeLocked = analyzeLoading || (lockOther && generateLoading);
  const generateLocked = generateLoading || (lockOther && analyzeLoading);
  const zone = previewState ? PREVIEW_ZONE[previewState] : hover;
  const analyze = zone === "analyze" && !analyzeLoading;
  const generate = zone === "generate" && !generateLoading;

  return (
    <div className={"relative h-[55px] w-[404px] max-w-full " + className} aria-busy={isLoading || undefined}>
      {/* The shadow under "Generate names" lives out here: the pill below clips whatever sticks out of it,
          which hid the shadow and with it the press effect. It follows the visible part of the olive button.
          Default, hovered and pressed shadows are the Primary button's: pressing flattens it. */}
      <div
        aria-hidden="true"
        className={
          "pointer-events-none absolute top-0 h-[55px] rounded-2xl transition-[left,width,box-shadow] duration-300 ease-out " +
          (analyze ? "left-[326px] w-[78px] " : "left-[101px] w-[303px] ") +
          (generateLocked
            ? "shadow-none"
            : pressed
              ? "shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)]"
              : "shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]")
        }
      />
    <div
      role="group"
      aria-label="Choose how to start"
      onMouseLeave={() => {
        setHover(null);
        setPressed(false);
      }}
      className="relative flex h-[55px] w-full overflow-hidden rounded-2xl bg-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--namegame-accent)]"
    >
      <button
        type="button"
        disabled={analyzeLocked}
        onClick={onAnalyze}
        // The full name is always on offer to screen readers, even while the button is short.
        aria-label="Analyze names I already have in mind"
        onMouseEnter={() => setHover("analyze")}
        onFocus={() => setHover("analyze")}
        onBlur={() => setHover(null)}
        className={
          (analyzeLoading ? "relative " : "") +
          (analyzeLocked ? "opacity-50 " : "") +
          "flex shrink-0 items-center overflow-hidden whitespace-nowrap bg-white px-5 text-base font-medium leading-6 outline-none transition-[width,color,background-color] duration-300 ease-out active:bg-[rgba(143,154,52,0.15)] " +
          (analyze ? "w-[326px] text-[var(--namegame-accent-dark)]" : "w-[101px] text-[var(--namegame-accent)]")
        }
      >
        <span className={analyzeLoading ? "invisible" : undefined}>Analyze</span>
        {analyzeLoading && <LoadingBar inset="inset-x-5" />}
        <span
          aria-hidden="true"
          className={
            "overflow-hidden transition-[max-width,opacity] duration-300 ease-out " +
            (analyze ? "max-w-[260px] opacity-100" : "max-w-0 opacity-0")
          }
        >
          &nbsp;names I already have in mind
        </span>
      </button>

      <button
        type="button"
        disabled={generateLocked}
        onClick={onGenerate}
        onMouseEnter={() => setHover("generate")}
        onFocus={() => setHover("generate")}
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
          "relative z-[1] flex shrink-0 items-center justify-center whitespace-nowrap rounded-2xl font-[family-name:var(--font-baloo)] text-xl font-bold leading-[27px] text-white outline-none transition-[width,background-color,box-shadow,transform] duration-300 ease-out active:bg-[var(--namegame-accent-dark)] " +
          (generateLocked ? "!bg-[#C7CC99] " : "") +
          (pressed ? "translate-y-[2px] scale-[0.985] " : "") +
          (analyze ? "w-[196px] " : "w-[303px] ") +
          (generate ? "bg-[var(--namegame-accent-dark)]" : "bg-[var(--namegame-accent)]")
        }
      >
        {generateLoading ? (
          <>
            <span className="invisible">Generate names</span>
            <LoadingBar />
          </>
        ) : (
          "Generate names"
        )}
      </button>

      {/* The pill's edge is an inset shadow so it is exactly 1.75px, like the Figma stroke.
          It sits above "Analyze" but below "Generate names" (z-[1]), so the olive button
          covers the edge instead of the edge running over it. */}
      <span
        aria-hidden="true"
        className={
          "pointer-events-none absolute inset-0 rounded-2xl transition-[box-shadow,opacity] duration-300 " +
          // A disabled side must not keep an enabled-looking edge: the edge fades with the "Analyze" side. A disabled "Generate names" is a solid pale olive that covers the edge under it.
          (analyzeLocked ? "opacity-50 " : "") +
          (analyze
            ? "shadow-[inset_0_0_0_1.75px_#7F892E]"
            : "shadow-[inset_0_0_0_1.75px_#8F9A34]")
        }
      />
    </div>
    </div>
  );
}
