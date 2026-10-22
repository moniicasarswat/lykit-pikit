"use client";

import { useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C4 (was screen 10) of the question gate (PRD Appendix A, row C4, one question with two controls: "How long should the name
 * be?" and "Set your naming rules"), in the version the product owner made in Figma: direction B "Syllable beads" with
 * the lever switches of direction G for the rules (frame 336:455 in the section "question10"). 10A is one answer out of
 * three cards, each with a bead picture of its rhythm; 10B is two lever switches. One answer is needed for 10A, so
 * Continue stays off until one is picked (FR-Q-3); the switches start off, and off is an answer.
 *
 * The 10A control is a radio group of cards, not the PRD's segmented control. The subtitle "Pick one." and the hints
 * under the answers ("1 to 2 syllables", "3+ syllables", "Any length") are design copy.
 */

export type LengthKey = "short" | "rhythmic" | "any";

export type SoundAnswer = { length: LengthKey; easyToSpell: boolean; worksGlobally: boolean };

type Palette = { tint: string; tone: string; viv: string; deep: string };
type Length = { key: LengthKey; name: string; hint: string; p: Palette };

// Each length answer has its own colour, as on the other question screens (blue, pink, amber); the rules are green.
const BLUE = { tint: "#E6EAF9", tone: "#A9B4E6", viv: "#6F82DB", deep: "#34408A" };
const PINK = { tint: "#FCE8EF", tone: "#EDAAC2", viv: "#E8709E", deep: "#A8325C" };
const AMBER = { tint: "#FAEFDC", tone: "#EDC88E", viv: "#F2A93B", deep: "#8A5A1F" };

const LENGTHS: Length[] = [
  { key: "short", name: "Short and punchy", hint: "1 to 2 syllables", p: BLUE },
  { key: "rhythmic", name: "Rhythmic and flowing", hint: "3+ syllables", p: PINK },
  { key: "any", name: "No preference", hint: "Any length", p: AMBER },
];

const RULES = [
  { key: "easyToSpell", text: "Must be easy to spell after hearing it spoken once" },
  { key: "worksGlobally", text: "Must work well across multiple languages globally" },
] as const;

// The rules are green (the same tones as questions 3 to 9).
const GREEN = { tint: "#DDF0E6", tone: "#9BD1B3", viv: "#4FBF8B", deep: "#2F6B4A" };

/** The bead picture of each answer, drawn in a 124 x 44px box. */
function Beads({ k, colour }: { k: LengthKey; colour: string }) {
  const t = "fill 300ms, stroke 300ms";
  // a line in the colour with a faint (20%) fill of the same colour, like the other question icons; the radii are
  // half a line width smaller so each bead keeps its outer size
  const bead = { fillOpacity: 0.2, strokeWidth: 3, style: { fill: colour, stroke: colour, transition: t } };
  return (
    <svg aria-hidden width={124} height={44} viewBox="0 0 124 44" fill="none" className="block overflow-visible">
      {k === "short" ? (
        <>
          <circle cx={46} cy={22} r={13.5} {...bead} />
          <circle cx={78} cy={22} r={13.5} {...bead} />
        </>
      ) : null}
      {k === "rhythmic" ? (
        <>
          {[
            [20, 22, 7],
            [38, 16, 10],
            [60, 20, 13],
            [86, 28, 10],
            [106, 22, 7],
          ].map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r - 1.5} {...bead} />
          ))}
        </>
      ) : null}
      {k === "any" ? (
        <>
          {[30, 62, 94].map((cx) => (
            <circle key={cx} cx={cx} cy={22} r={10} {...bead} strokeWidth={2.4} strokeDasharray="4 4" />
          ))}
        </>
      ) : null}
    </svg>
  );
}

function LengthCard({ l, i, picked, onPick }: { l: Length; i: number; picked: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={picked}
      onClick={onPick}
      className="group relative block text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      style={{ width: 212, height: 140, borderRadius: 20 }}
      data-index={i}
    >
      <span
        aria-hidden
        className="absolute inset-0 block rounded-[20px] transition-[background-color,box-shadow,transform] duration-300 ease-out group-hover:-translate-y-0.5 motion-reduce:transition-none"
        style={{
          backgroundColor: picked ? l.p.tint : "rgba(255,255,255,0.8)",
          boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        }}
      />
      <span aria-hidden className="absolute block" style={{ left: 44, top: 16 }}>
        <Beads k={l.key} colour={picked ? l.p.viv : l.p.tone} />
      </span>
      <span
        className="absolute block text-center font-[family-name:var(--font-baloo)] text-[18px] font-medium leading-7 transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 16, right: 16, top: 68.5, color: picked ? "#1F2A12" : "#4B5036" }}
      >
        {l.name}
      </span>
      <span
        className="absolute block text-center font-[family-name:var(--font-inter)] text-[13px] leading-[17px] transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 16, right: 16, top: 97.5, color: picked ? l.p.deep : "#6B6F55" }}
      >
        {l.hint}
      </span>
    </button>
  );
}

/** A rule as a lever switch: the lever is up and green when on, down and white when off. */
function RuleSwitch({ text, on, onToggle }: { text: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className="relative block text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      style={{ width: 295, height: 78, borderRadius: 20 }}
    >
      <span
        aria-hidden
        className="absolute inset-0 block rounded-[20px] transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none"
        style={{
          backgroundColor: on ? GREEN.tint : "rgba(255,255,255,0.8)",
          boxShadow: on ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        }}
      />
      <span
        aria-hidden
        className="absolute block rounded-[15px] transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 19, top: 15, width: 30, height: 48, backgroundColor: on ? GREEN.tone : "#D5DAC0" }}
      >
        <span
          className="absolute block rounded-full transition-[top,background-color,border-color] duration-300 ease-out motion-reduce:transition-none"
          style={{
            left: 2,
            top: on ? 3 : 20,
            width: 26,
            height: 26,
            backgroundColor: on ? GREEN.viv : "#FFFFFF",
            border: on ? "3px solid #FFFFFF" : "2px solid #BBC190",
            boxShadow: "0px 2px 4px 0px rgba(41,51,20,0.25)",
          }}
        />
      </span>
      <span
        className="absolute block font-[family-name:var(--font-inter)] text-[13px] leading-[17px] transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 65, top: 22, width: 208, color: on ? GREEN.deep : "#4B5036" }}
      >
        {text}
      </span>
    </button>
  );
}

export function QuestionSound({
  initialLength,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked and both rules off. */
  initialLength?: LengthKey | null;
  onContinue?: (answer: SoundAnswer) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (answer: SoundAnswer) => void;
}) {
  const [length, setLength] = useState<LengthKey | null>(initialLength ?? null);
  const [rules, setRules] = useState({ easyToSpell: false, worksGlobally: false });

  const onKey = (e: React.KeyboardEvent) => {
    const idx = length ? LENGTHS.findIndex((l) => l.key === length) : -1;
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(LENGTHS.length - 1, idx + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, idx - 1);
    else return;
    e.preventDefault();
    setLength(LENGTHS[next].key);
  };

  const answer = (): SoundAnswer => ({ length: length as LengthKey, ...rules });

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          How long should the name be?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick one.</p>

        {/* Padding with the same negative margin: leaves room for the shadows without moving anything. */}
        <div style={{ margin: "-20px -48px -48px", padding: 48 }}>
          <div role="radiogroup" aria-label="Name length" onKeyDown={onKey} className="flex" style={{ gap: 16 }}>
            {LENGTHS.map((l, i) => (
              <LengthCard key={l.key} l={l} i={i} picked={length === l.key} onPick={() => setLength(l.key)} />
            ))}
          </div>

          <h2 className="text-center font-[family-name:var(--font-baloo)] text-base font-normal leading-[26px] text-[#1F2A12]" style={{ marginTop: 38 }}>
            Set your naming rules
          </h2>
          <div role="group" aria-label="Naming rules" className="flex justify-center" style={{ gap: 16, marginTop: 10 }}>
            {RULES.map((r) => (
              <RuleSwitch key={r.key} text={r.text} on={rules[r.key]} onToggle={() => setRules((cur) => ({ ...cur, [r.key]: !cur[r.key] }))} />
            ))}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {length ? `${LENGTHS.find((l) => l.key === length)!.name} picked.` : ""}
        </p>

        {length ? (
          <QuestionCta className="mt-7" onContinue={() => onContinue?.(answer())} onMore={() => onMore?.(answer())} />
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
