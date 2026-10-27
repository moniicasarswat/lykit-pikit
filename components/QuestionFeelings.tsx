"use client";

import { useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C3 (was screen 9) of the question gate (PRD Appendix A, "Emotional aftertaste": "Pick the icons that represent the
 * feeling your name should evoke", emoji matrix, select up to 3, at least 1), in the version the product owner picked:
 * direction A "Icon tiles" from the Figma section "question9" (frames 326:90, 326:203 and 326:324, with their edits to
 * the tile size and the check badge). Seven 150 x 140px tiles in a 4 + 3 grid. A picked tile takes its tint and a
 * shadow and gets a round notch in its top-right corner with a check badge in it, as on the name cards. At three picked
 * the other tiles go to 45% and stop reacting; tapping a picked tile puts it back. One pick is required, so Continue
 * stays off until there is one (FR-Q-3).
 *
 * The icons are drawn vector icons (a line with a faint fill, like the other question icons), not the PRD's emoji, and each feeling is named with the first PRD word and
 * the rest as its keywords. The subtitle ("Pick up to 3." / "Picked 2 of 3.") is design copy.
 */

export type FeelingKey = "speed" | "trust" | "magic" | "natural" | "community" | "energy" | "smart";

type Feeling = { key: FeelingKey; name: string; kw: string; tint: string; tone: string; viv: string; deep: string };

const FEELINGS: Feeling[] = [
  { key: "speed", name: "Speed", kw: "innovation, forward-thinking", tint: "#E6EAF9", tone: "#A9B4E6", viv: "#6F82DB", deep: "#34408A" },
  { key: "trust", name: "Trust", kw: "security, reliability", tint: "#DDF1F3", tone: "#9AD0D8", viv: "#3FA7B5", deep: "#1F6670" },
  { key: "magic", name: "Magic", kw: "delight, premium", tint: "#FCE8EF", tone: "#EDAAC2", viv: "#E8709E", deep: "#A8325C" },
  { key: "natural", name: "Natural", kw: "organic, calm", tint: "#DDF0E6", tone: "#9BD1B3", viv: "#4FBF8B", deep: "#2F6B4A" },
  { key: "community", name: "Community", kw: "friendly, accessible", tint: "#FAEFDC", tone: "#EDC88E", viv: "#F2A93B", deep: "#8A5A1F" },
  { key: "energy", name: "Energy", kw: "power, action", tint: "#FBE6DD", tone: "#F0B49C", viv: "#E8794F", deep: "#8F3C1D" },
  { key: "smart", name: "Smart", kw: "analytical, expert", tint: "#EBE4F7", tone: "#C3B3E8", viv: "#9A7FD6", deep: "#52388A" },
];

const MAX = 3;
const TILE_W = 150;
const TILE_H = 140;

// The tile outline with a round notch (radius 16, its two ends rounded with 3px as on the name card) cut from its top-right corner, centred 10px in from the right edge
// and 10px down: the NameCard header notch, for a 150 x 140 tile with 20px corners.
const NOTCHED_TILE = "path('M20 0H124.51Q127.51 0 125.9 2.4A16 16 0 0 0 147.5 24.13Q150 22.49 150 25.49V120A20 20 0 0 1 130 140H20A20 20 0 0 1 0 120V20A20 20 0 0 1 20 0Z')";

function starPath(x: number, y: number, s: number) {
  return `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;
}

/**
 * The icon of each feeling, drawn in a 48px box in the same style as the other question icons: a line in the colour
 * with a faint (20%) fill of the same colour inside the closed shapes. `c` is the colour.
 */
function FeelingIcon({ k, c, bg }: { k: FeelingKey; c: string; bg: string }) {
  const t = "fill 300ms, stroke 300ms";
  const line = { stroke: c, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, transition: t };
  const shape = { ...line, fill: c, fillOpacity: 0.2 };
  const open = { ...line, fill: "none" };
  return (
    <svg aria-hidden width={40} height={40} viewBox="0 0 48 48" fill="none" className="block overflow-visible">
      {k === "speed" ? (
        <>
          {/* fins and flame first, then the body on top with an opaque copy in the card colour so it hides them where they meet */}
          <path d="M16 24L8 35L16 33Z" style={shape} />
          <path d="M32 24L40 35L32 33Z" style={shape} />
          <path d="M20 34H28L24 44Z" style={shape} />
          <path d="M24 3.5C33 9 35 20 32 31H16C13 20 15 9 24 3.5Z" style={{ fill: bg, stroke: bg, strokeWidth: 3, strokeLinejoin: "round" }} />
          <path d="M24 3.5C33 9 35 20 32 31H16C13 20 15 9 24 3.5Z" style={shape} />
          <circle cx={24} cy={17} r={4} style={open} />
        </>
      ) : null}
      {k === "trust" ? (
        <>
          <path d="M24 4L40 10V22C40 32 33 40 24 44C15 40 8 32 8 22V10Z" style={shape} />
          <path d="M16.5 23L22 28.5L31.5 18" style={open} />
        </>
      ) : null}
      {k === "magic" ? (
        <>
          <path d={starPath(21, 26, 16)} style={shape} />
          <path d={starPath(39, 10, 6.5)} style={shape} />
          <path d={starPath(38, 38, 5)} style={shape} />
        </>
      ) : null}
      {k === "natural" ? (
        <>
          <path d="M8 40C8 18 20 8 40 8C40 28 30 40 8 40Z" style={shape} />
          <path d="M10 38L28 20" style={open} />
        </>
      ) : null}
      {k === "community" ? (
        <>
          <circle cx={16} cy={15} r={6} style={shape} />
          <path d="M5 40Q5 26 16 26Q27 26 27 40Z" style={shape} />
          {/* the person in front hides the one behind: an opaque copy in the card colour under the faint fill */}
          <circle cx={32} cy={15} r={6} style={{ fill: bg, stroke: bg, strokeWidth: 3 }} />
          <path d="M20 40Q20 26 32 26Q44 26 44 40Z" style={{ fill: bg, stroke: bg, strokeWidth: 3, strokeLinejoin: "round" }} />
          <circle cx={32} cy={15} r={6} style={shape} />
          <path d="M20 40Q20 26 32 26Q44 26 44 40Z" style={shape} />
        </>
      ) : null}
      {k === "energy" ? <path d="M28 4L10 27H22L19 44L38 20H26Z" style={shape} /> : null}
      {k === "smart" ? (
        <>
          <path d="M24 4C15 4 10 10.5 10 17C10 23 12.5 25.5 15.5 29.5V33.5H32.5V29.5C35.5 25.5 38 23 38 17C38 10.5 33 4 24 4Z" style={shape} />
          <rect x={18} y={37} width={12} height={5} rx={2.5} style={shape} />
          <path d="M20 23L24 18L28 23" style={open} />
        </>
      ) : null}
    </svg>
  );
}

function Tile({ f, picked, off, onToggle }: { f: Feeling; picked: boolean; off: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={picked}
      aria-disabled={off}
      onClick={onToggle}
      className={
        "group relative block text-left outline-none transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none " +
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)] " +
        (off ? "cursor-default opacity-45" : "hover:-translate-y-0.5")
      }
      style={{ width: TILE_W, height: TILE_H, borderRadius: 20 }}
    >
      {/* The shadow is its own layer, so the notch clip does not cut it. A picked tile has the name card shadow (offset
          down with a negative spread), which stays below the tile and so leaves the notch clean. */}
      <span
        aria-hidden
        className="absolute inset-0 block rounded-[20px] transition-[box-shadow] duration-300 motion-reduce:transition-none"
        style={{ boxShadow: picked ? "0px 14px 22px -10px rgba(20,26,10,0.35)" : "0px 4px 10px 0px rgba(41,51,20,0.05)" }}
      />
      <span
        aria-hidden
        className="absolute inset-0 block rounded-[20px] transition-opacity duration-300 motion-reduce:transition-none"
        style={{ backgroundColor: "rgba(255,255,255,0.8)", opacity: picked ? 0 : 1 }}
      />
      <span
        aria-hidden
        className="absolute inset-0 block transition-opacity duration-300 motion-reduce:transition-none"
        style={{ backgroundColor: f.tint, clipPath: NOTCHED_TILE, opacity: picked ? 1 : 0 }}
      />
      <span aria-hidden className="absolute block" style={{ left: (TILE_W - 40) / 2, top: 16 }}>
        <FeelingIcon k={f.key} c={picked ? f.viv : f.tone} bg={picked ? f.tint : "#FFFFFF"} />
      </span>
      <span
        className="absolute block text-center font-[family-name:var(--font-baloo)] text-[18px] font-medium leading-7 transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 16, right: 16, top: 64, color: picked ? "#1F2A12" : "#4B5036" }}
      >
        {f.name}
      </span>
      <span
        className="absolute block text-center font-[family-name:var(--font-inter)] text-[13px] leading-[17px] transition-colors duration-300 motion-reduce:transition-none"
        style={{ left: 16, right: 16, top: 93, color: picked ? f.deep : "#6B6F55" }}
      >
        {f.kw}
      </span>
      {/* the check badge in the notch (24px, hanging 2px off the corner) */}
      <span
        aria-hidden
        className="pointer-events-none absolute flex items-center justify-center rounded-full border-[1.5px] transition-opacity duration-300 motion-reduce:transition-none"
        style={{ left: TILE_W - 22, top: -2, width: 24, height: 24, backgroundColor: f.viv, borderColor: f.viv, opacity: picked ? 1 : 0 }}
      >
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" className="block">
          <path d="M6.7 12.3L10.4 16.4L17.3 8.8" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

export function QuestionFeelings({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked. */
  initialPicked?: FeelingKey[];
  onContinue?: (picked: FeelingKey[]) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: FeelingKey[]) => void;
}) {
  const [picked, setPicked] = useState<FeelingKey[]>(initialPicked ?? []);
  const full = picked.length >= MAX;

  const toggle = (k: FeelingKey) =>
    setPicked((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : cur.length >= MAX ? cur : [...cur, k]));

  const rows = [FEELINGS.slice(0, 4), FEELINGS.slice(4)];

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          Pick the icons that represent the feeling<br />your name should evoke
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">
          {picked.length ? `Picked ${picked.length} of ${MAX}.` : `Pick up to ${MAX}.`}
        </p>

        {/* Padding with the same negative margin: leaves room for the shadows and the badges without moving anything. */}
        <div style={{ margin: "-18px -48px -48px", padding: 48 }}>
          <div role="group" aria-label="Feelings" className="flex flex-col items-center gap-4">
            {rows.map((row, r) => (
              <div key={r} className="flex gap-4">
                {row.map((f) => (
                  <Tile key={f.key} f={f} picked={picked.includes(f.key)} off={full && !picked.includes(f.key)} onToggle={() => toggle(f.key)} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {picked.length ? `Picked ${picked.map((k) => FEELINGS.find((f) => f.key === k)!.name).join(", ")}.` : ""}
        </p>

        {picked.length ? (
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
