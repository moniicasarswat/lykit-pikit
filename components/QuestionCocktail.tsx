"use client";

import { useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C3 (was screen 8) of the question gate (PRD Appendix A, "Cocktail party test": "If someone mentions your brand in a
 * loud, crowded room, what is the most important outcome?", pick one), in the version the product owner picked:
 * direction G "Single icon" from the Figma section "question8" (frame 324:89, edited by the product owner from the Bubble cards D). The four
 * outcomes are speech bubbles, each with one abstract mark, whose tails point at a person in a faint crowd. Picking one
 * lifts its bubble, gives it its colour and lights up its person. One answer is required, so Continue stays off until
 * one is picked (FR-Q-3).
 *
 * The outcomes are the PRD's. The Vibe text is the product owner's shorter version ("Don’t know what it is, but it sounds cool");
 * the subtitle "Pick one." is design copy. The control is a radio group: a picked option
 * stays picked until another is picked.
 */

export type CocktailKey = "clarity" | "intrigue" | "vibe" | "recall";

type Option = { key: CocktailKey; name: string; desc: string; tint: string; tone: string; viv: string; deep: string };

const OPTIONS: Option[] = [
  { key: "clarity", name: "Instant clarity", desc: "They know what we sell", tint: "#E6EAF9", tone: "#A9B4E6", viv: "#6F82DB", deep: "#34408A" },
  { key: "intrigue", name: "Intrigue", desc: "It sparks a question", tint: "#FAEFDC", tone: "#EDC88E", viv: "#F2A93B", deep: "#8A5A1F" },
  { key: "vibe", name: "Vibe", desc: "Don’t know what it is, but it sounds cool", tint: "#FCE8EF", tone: "#EDAAC2", viv: "#E8709E", deep: "#A8325C" },
  { key: "recall", name: "Recall", desc: "So catchy they will not forget it by morning", tint: "#DDF0E6", tone: "#9BD1B3", viv: "#4FBF8B", deep: "#2F6B4A" },
];

// ---- geometry (px, from the Figma frame; the board is its 940px wide part, x 30 to 970)
const BOARD_W = 848;
const BOARD_H = 308;
const BUBBLE_W = 200;
const BUBBLE_H = 184;
const PITCH = 216;
const LIFT = 13; // an unpicked bubble sits 13px lower than a picked one
const PERSON_X = 71; // the person under the tail, from the bubble's left edge
const NEIGHBOUR_X = 129; // the faint neighbour beside them (58px further)

/**
 * The mark of each outcome: one plain icon, drawn in the Figma frame "G · Single icon" (324:89) and placed as there.
 * Each icon sits in a 120 x 65px area at (40, 20) of the bubble; the offsets below are the icon's position in that
 * area (the exported icons carry half a stroke of margin).
 */
function Mark({ k, colour }: { k: CocktailKey; colour: string }) {
  const t = "fill 300ms, stroke 300ms";
  return (
    <svg aria-hidden width={BUBBLE_W} height={100} viewBox={`0 0 ${BUBBLE_W} 100`} className="absolute left-0 top-0 block overflow-visible">
      {k === "clarity" ? (
        <svg x={78} y={25.19} width={47} height={54} viewBox="0 0 47 54" fill="none" overflow="visible">
          <path d="M0 22.373H33.86V39.303C33.86 43.1517 32.3311 46.8427 29.6097 49.5642C26.8883 52.2856 23.1972 53.8145 19.3486 53.8145H14.5114C10.6628 53.8145 6.97172 52.2856 4.2503 49.5642C1.52888 46.8427 0 43.1517 0 39.303V22.373Z" fill={colour} fillOpacity={0.2} stroke={colour} strokeWidth={3.6} strokeLinejoin="round" style={{ transition: t }} />
          <path d="M33.8604 27.2109H37.4882C39.4125 27.2109 41.2581 27.9754 42.6188 29.3361C43.9795 30.6968 44.7439 32.5423 44.7439 34.4666C44.7439 36.391 43.9795 38.2365 42.6188 39.5972C41.2581 40.9579 39.4125 41.7224 37.4882 41.7224H33.8604" stroke={colour} strokeWidth={3.62786} style={{ transition: t }} />
          <path d="M8.46529 13.9073C6.04672 9.87635 6.04672 5.8454 8.46529 1.81445M20.5581 13.9073C18.1396 9.87635 18.1396 5.8454 20.5581 1.81445" stroke={colour} strokeWidth={3.62786} strokeLinecap="round" style={{ transition: t }} />
        </svg>
      ) : null}
      {k === "intrigue" ? (
        <svg x={72} y={25} width={56} height={56} viewBox="0 0 56 56" fill="none" overflow="visible">
          <circle cx={28} cy={28} r={26} fill={colour} fillOpacity={0.2} stroke={colour} strokeWidth={4} style={{ transition: t }} />
          <path d="M19 20.0003C19.0897 18.4712 19.5682 16.9903 20.3902 15.6977C21.2121 14.4052 22.3504 13.3439 23.6972 12.6142C25.0439 11.8845 26.5547 11.5106 28.0863 11.5279C29.618 11.5452 31.1199 11.9532 32.4498 12.7132C33.7797 13.4731 34.8937 14.5599 35.6862 15.8707C36.4788 17.1815 36.9236 18.6729 36.9787 20.2036C37.0338 21.7344 36.6973 23.2539 36.0011 24.6183C35.3048 25.9826 34.2719 27.1467 33 28.0003C29.6667 30.0003 28 33.0003 28 37.0003" stroke={colour} strokeWidth={5} strokeLinecap="round" style={{ transition: t }} />
          <circle cx={28} cy={45} r={3.2} fill={colour} style={{ transition: t }} />
        </svg>
      ) : null}
      {k === "vibe" ? (
        <svg x={60} y={38} width={80} height={29} viewBox="0 0 80 29" fill="none" overflow="visible">
          <path d="M0 0H35.5909V13.1818C35.5909 17.3771 33.9244 21.4005 30.9579 24.367C27.9914 27.3334 23.968 29 19.7727 29H15.8182C11.6229 29 7.59952 27.3334 4.63304 24.367C1.66655 21.4005 0 17.3771 0 13.1818V0Z" fill={colour} fillOpacity={0.2} stroke={colour} strokeWidth={3.6} strokeLinejoin="round" style={{ transition: t }} />
          <path d="M43.5 0H79.0909V13.1818C79.0909 17.3771 77.4244 21.4005 74.4579 24.367C71.4914 27.3334 67.468 29 63.2727 29H59.3182C55.1229 29 51.0995 27.3334 48.133 24.367C45.1666 21.4005 43.5 17.3771 43.5 13.1818V0Z" fill={colour} fillOpacity={0.2} stroke={colour} strokeWidth={3.6} strokeLinejoin="round" style={{ transition: t }} />
          <path d="M35.5908 5.27344H43.4999" stroke={colour} strokeWidth={5.27273} style={{ transition: t }} />
        </svg>
      ) : null}
      {k === "recall" ? (
        <svg x={58.4} y={24.4} width={84} height={58} viewBox="0 0 84 58" fill="none" overflow="visible">
          <path d="M13 54.6C13 47.0148 16.0132 39.7403 21.3767 34.3767C26.7403 29.0132 34.0148 26 41.6 26C49.1852 26 56.4597 29.0132 61.8233 34.3767C67.1868 39.7403 70.2 47.0148 70.2 54.6H13Z" fill={colour} fillOpacity={0.2} stroke={colour} strokeWidth={4} strokeLinejoin="round" style={{ transition: t }} />
          <path d="M2.59961 54.5996H80.5996" stroke={colour} strokeWidth={5.2} strokeLinecap="round" style={{ transition: t }} />
          <path d="M41.6004 12.9996V2.59961M18.2004 23.3996L10.4004 15.5996M65.0004 23.3996L72.8004 15.5996" stroke={colour} strokeWidth={5.2} strokeLinecap="round" style={{ transition: t }} />
        </svg>
      ) : null}
    </svg>
  );
}

function OptionColumn({ o, i, picked, onPick }: { o: Option; i: number; picked: boolean; onPick: () => void }) {
  const top = picked ? 0 : LIFT;
  const bubble = picked ? o.tint : "rgba(255,255,255,0.8)";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={picked}
      onClick={onPick}
      className="group absolute block text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      style={{ left: i * PITCH, top: 0, width: BUBBLE_W, height: BOARD_H, borderRadius: 20 }}
    >
      {/* the bubble and its tail rise together on hover */}
      <span className="absolute inset-0 block transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
      {/* the bubble, lifted when picked */}
      <span
        className="absolute left-0 block rounded-[20px] transition-[top,background-color,box-shadow] duration-300 ease-out motion-reduce:transition-none"
        style={{ top, width: BUBBLE_W, height: BUBBLE_H, backgroundColor: bubble, boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)" }}
      >
        <Mark k={o.key} colour={picked ? o.viv : o.tone} />
        <span className="absolute left-4 right-4 block text-center font-[family-name:var(--font-baloo)] text-[18px] font-medium leading-7 transition-colors duration-300 motion-reduce:transition-none" style={{ top: 94.5, color: picked ? "#1F2A12" : "#4B5036" }}>
          {o.name}
        </span>
        <span className="absolute left-4 right-4 block text-center font-[family-name:var(--font-inter)] text-[13px] leading-[17px] transition-colors duration-300 motion-reduce:transition-none" style={{ top: 123.5, color: picked ? o.deep : "#6B6F55" }}>
          {o.desc}
        </span>
      </span>
      {/* the tail, which follows the bubble */}
      <svg
        aria-hidden
        width={28}
        height={22}
        viewBox="0 0 28 22"
        className="absolute block transition-[top] duration-300 ease-out motion-reduce:transition-none"
        style={{ left: 65, top: top + BUBBLE_H }}
      >
        <path d="M0 0 L28 0 L6 22 Z" fill={bubble} style={{ transition: "fill 300ms" }} />
      </svg>
      </span>
      {/* the person the tail points at, and a faint neighbour close beside them */}
      <span aria-hidden className="absolute block rounded-full transition-colors duration-300 motion-reduce:transition-none" style={{ left: PERSON_X - 15, top: 228, width: 30, height: 30, backgroundColor: picked ? o.viv : "#B3B99C" }} />
      <span aria-hidden className="absolute block rounded-[18px] transition-colors duration-300 motion-reduce:transition-none" style={{ left: PERSON_X - 26, top: 262, width: 52, height: 36, backgroundColor: picked ? o.viv : "#B3B99C" }} />
      <span aria-hidden className="absolute block rounded-full" style={{ left: NEIGHBOUR_X - 15, top: 228, width: 30, height: 30, backgroundColor: "rgba(213,218,192,0.7)" }} />
      <span aria-hidden className="absolute block rounded-[18px]" style={{ left: NEIGHBOUR_X - 26, top: 262, width: 52, height: 36, backgroundColor: "rgba(213,218,192,0.7)" }} />
      <span className="sr-only">{`${o.name}: ${o.desc}`}</span>
    </button>
  );
}

export function QuestionCocktail({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked. */
  initialPicked?: CocktailKey | null;
  onContinue?: (picked: CocktailKey) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: CocktailKey) => void;
}) {
  const [picked, setPicked] = useState<CocktailKey | null>(initialPicked ?? null);

  const onKey = (e: React.KeyboardEvent) => {
    const idx = picked ? OPTIONS.findIndex((o) => o.key === picked) : -1;
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(OPTIONS.length - 1, idx + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, idx - 1);
    else return;
    e.preventDefault();
    setPicked(OPTIONS[next].key);
  };

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="max-w-[1160px] text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          If someone mentions your brand in a loud,<br />crowded room, what is the most important outcome?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick one.</p>

        {/* Padding with the same negative margin: leaves room for the shadows without moving anything. */}
        <div style={{ margin: "-20px -48px -48px", padding: 48 }}>
          <div role="radiogroup" aria-label="The most important outcome" onKeyDown={onKey} className="relative mx-auto" style={{ width: BOARD_W, height: BOARD_H }}>
            {OPTIONS.map((o, i) => (
              <OptionColumn key={o.key} o={o} i={i} picked={picked === o.key} onPick={() => setPicked(o.key)} />
            ))}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {picked ? `${OPTIONS.find((o) => o.key === picked)!.name} picked.` : ""}
        </p>

        {picked ? (
          <QuestionCta className="mt-7" onContinue={() => onContinue?.(picked)} onMore={() => onMore?.(picked)} />
        ) : (
          <button
            type="button"
            disabled
            className="mt-7 inline-flex cursor-not-allowed items-center justify-center rounded-[20px] bg-[#CDD3A0] px-12 py-3 font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white"
          >
            Pick one to continue
          </button>
        )}
      </div>
    </QuestionFrame>
  );
}
