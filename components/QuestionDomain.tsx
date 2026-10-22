"use client";

import { useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C5 (was screen 11) of the question gate (PRD Appendix A, row C5, "Domain and logistics": "How important is an
 * exact-match domain (.com)?", single select), in the version the product owner picked: direction A "Address bars" in
 * the Figma section "question11" (frames 346:2218, 346:2310 and 346:2404). Three cards 232 x 176px; each shows what the
 * web address would look like for its answer (one exact .com bar, two bars with a modifier, three bars with modern
 * endings), with the ending coloured. Every option has its own colour (blue, amber, green). One answer is required,
 * so Continue stays off until one is picked (FR-Q-3).
 *
 * "yourname" is a stand-in; the hints ("We must have the exact .com", "Modifiers are fine", "Open to modern
 * extensions") are short versions of the PRD options, and "Pick one." is design copy. The control is a radio group of
 * cards, as the PRD says (radio buttons); a picked card stays picked until another is picked.
 */

export type DomainKey = "dealbreaker" | "flexible" | "alternative";

type Bar = { text: string; ext: string; x: number; y: number; w: number; h: number; fs: number; lh: number; textY: number };

type Option = { key: DomainKey; name: string; hint: string; tint: string; tone: string; viv: string; deep: string; bars: Bar[] };

const OPTIONS: Option[] = [
  {
    key: "dealbreaker",
    name: "Dealbreaker",
    hint: "We must have the exact .com",
    tint: "#E6EAF9",
    tone: "#A9B4E6",
    viv: "#6F82DB",
    deep: "#34408A",
    bars: [{ text: "yourname.com", ext: ".com", x: 20, y: 28, w: 192, h: 36, fs: 14, lh: 17, textY: 8.9 }],
  },
  {
    key: "flexible",
    name: "Flexible",
    hint: "Modifiers are fine",
    tint: "#FAEFDC",
    tone: "#EDC88E",
    viv: "#F2A93B",
    deep: "#8A5A1F",
    bars: [
      { text: "getyourname.com", ext: ".com", x: 20, y: 16, w: 192, h: 30, fs: 13, lh: 16, textY: 6.55 },
      { text: "yournameapp.com", ext: ".com", x: 20, y: 52, w: 192, h: 30, fs: 13, lh: 16, textY: 6.55 },
    ],
  },
  {
    key: "alternative",
    name: "Alternative",
    hint: "Open to modern extensions",
    tint: "#DDF0E6",
    tone: "#9BD1B3",
    viv: "#4FBF8B",
    deep: "#2F6B4A",
    bars: [
      { text: "yourname.io", ext: ".io", x: 36, y: 12, w: 160, h: 22, fs: 12, lh: 15, textY: 3.2 },
      { text: "yourname.co", ext: ".co", x: 36, y: 38, w: 160, h: 22, fs: 12, lh: 15, textY: 3.2 },
      { text: "yourname.ai", ext: ".ai", x: 36, y: 64, w: 160, h: 22, fs: 12, lh: 15, textY: 3.2 },
    ],
  },
];

const CARD_W = 232;
const CARD_H = 176;
const GAP = 16;

function AddressBar({ b, o, picked }: { b: Bar; o: Option; picked: boolean }) {
  const base = b.text.slice(0, b.text.length - b.ext.length);
  const ring = picked ? o.viv : o.tone;
  return (
    <span
      aria-hidden
      className="absolute block transition-[box-shadow,background-color] duration-300 motion-reduce:transition-none"
      style={{ left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.h / 2, backgroundColor: `${ring}33`, boxShadow: `inset 0 0 0 1.5px ${ring}` }}
    >
      <span
        className="absolute block rounded-full transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: b.h / 2 - 4, top: b.h / 2 - 4, width: 8, height: 8, backgroundColor: ring }}
      />
      <span
        className="absolute block whitespace-nowrap font-[family-name:var(--font-inter)] font-medium"
        style={{ left: b.h / 2 + 10, top: b.textY, fontSize: b.fs, lineHeight: `${b.lh}px` }}
      >
        <span className="transition-colors duration-300 motion-reduce:transition-none" style={{ color: picked ? "#1F2A12" : "#4B5036" }}>
          {base}
        </span>
        <span className="transition-colors duration-300 motion-reduce:transition-none" style={{ color: picked ? o.viv : o.deep }}>
          {b.ext}
        </span>
      </span>
    </span>
  );
}

function Card({ o, i, picked, onPick }: { o: Option; i: number; picked: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={picked}
      onClick={onPick}
      data-index={i}
      className="group relative block text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      style={{ width: CARD_W, height: CARD_H, borderRadius: 20 }}
    >
      <span
        aria-hidden
        className="absolute inset-0 block rounded-[20px] transition-[background-color,box-shadow,transform] duration-300 ease-out group-hover:-translate-y-0.5 motion-reduce:transition-none"
        style={{
          backgroundColor: picked ? o.tint : "rgba(255,255,255,0.8)",
          boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        }}
      />
      {o.bars.map((b) => (
        <AddressBar key={b.text} b={b} o={o} picked={picked} />
      ))}
      <span
        className="absolute block text-center font-[family-name:var(--font-baloo)] text-[18px] font-medium leading-7 transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 16, right: 16, top: 100.5, color: picked ? "#1F2A12" : "#4B5036" }}
      >
        {o.name}
      </span>
      <span
        className="absolute block text-center font-[family-name:var(--font-inter)] text-[13px] leading-[17px] transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 16, right: 16, top: 129.5, color: picked ? o.deep : "#6B6F55" }}
      >
        {o.hint}
      </span>
    </button>
  );
}

export function QuestionDomain({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked. */
  initialPicked?: DomainKey | null;
  onContinue?: (picked: DomainKey) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: DomainKey) => void;
}) {
  const [picked, setPicked] = useState<DomainKey | null>(initialPicked ?? null);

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
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          How important is an exact-match domain (.com)?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick one.</p>

        {/* Padding with the same negative margin: leaves room for the shadows without moving anything. */}
        <div style={{ margin: "-20px -48px -48px", padding: 48 }}>
          <div role="radiogroup" aria-label="Exact-match domain" onKeyDown={onKey} className="flex" style={{ gap: GAP }}>
            {OPTIONS.map((o, i) => (
              <Card key={o.key} o={o} i={i} picked={picked === o.key} onPick={() => setPicked(o.key)} />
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
