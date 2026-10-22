"use client";

import { useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question A3 (was screen 5) of the question gate (PRD Appendix A, "Where do you see this business in 5 years?", pick one), in
 * the version the product owner picked: concept D "Front pages" from the Figma section "question5" (frames 234:89 and
 * 234:173). The user pictures the business five years from now as the front page of a newspaper and picks the
 * headline they want to read: Hyper-focused, Broad ecosystem or Geographic expansion (the option names and their
 * descriptions are the PRD's; the headlines are design copy).
 *
 * Tap a front page to pick it: it straightens, lifts and glows while the others stay slightly crooked. Tap it again to
 * clear it. One answer is required, so Continue stays off until a page is picked (FR-Q-3).
 */

export type FutureKey = "focus" | "eco" | "geo";

// The board is drawn at BOARD_ZOOM (zoom, so the space it takes shrinks too); text sizes are divided by it (and multiplied by TEXT_SCALE) so a word shows at TEXT_SCALE of its design size on screen.
const BOARD_ZOOM = 0.8;
const TEXT_SCALE = 0.75; // all texts are drawn at 0.75x of their design size
const fs = (px: number) => (px * TEXT_SCALE) / BOARD_ZOOM;

type Option = { key: FutureKey; name: string; desc: string; headline: string; tint: string; tone: string; viv: string; deep: string; tilt: number };

const OPTIONS: Option[] = [
  { key: "focus", name: "Hyper-focused", desc: "One specific thing better than anyone else", headline: "Your brand: the best at one thing", tint: "#FBE6DD", tone: "#F0B49C", viv: "#E8794F", deep: "#8F3C1D", tilt: -2 },
  { key: "eco", name: "Broad ecosystem", desc: "Many categories and lifestyles", headline: "Your brand now fills a whole lifestyle", tint: "#DDF0E6", tone: "#9BD1B3", viv: "#4FBF8B", deep: "#2F6B4A", tilt: 1.5 },
  { key: "geo", name: "Geographic expansion", desc: "From local to global, a name not tied to a city", headline: "From local favourite to global name", tint: "#E6EAF9", tone: "#A9B4E6", viv: "#6F82DB", deep: "#34408A", tilt: -1 },
];

// ---- geometry (px, from the Figma frame: a 1000 x 450 board)
const BOARD_W = 1000;
const BOARD_H = 450;
const PAPER_W = 260;
const PAPER_H = 330;
const pageX = (i: number) => 35 + i * 330;

// Top-left corners of the 27 small map dots (5px each), as placed in the Figma frame (234:89, "Map dot" in the Geographic expansion page).
const MAP_DOTS: [number, number][] = [[3, 31.7], [24.5, 9.4], [3.7, 75.6], [25.3, 53.3], [46.8, 31], [68.3, 8.7], [26, 97.1], [47.6, 74.8], [69.1, 52.5], [90.6, 30.2], [112.2, 7.9], [69.9, 96.3], [91.4, 74], [112.9, 51.7], [134.5, 29.4], [156, 7.1], [113.7, 95.6], [135.2, 73.3], [156.8, 51], [178.3, 28.7], [199.8, 6.4], [157.5, 94.8], [179.1, 72.5], [200.6, 50.2], [222.1, 27.9], [190.6, 105.2], [212.1, 82.9]];

// The small dots around the big one on the Broad ecosystem picture (x, y, radius) and where each dashed link ends, as placed in the Figma frame 234:173 (the picked card): centre of each ellipse and the end of each "Dashed link" line.
const SATELLITES: [number, number, number][] = [[31, 30.5, 5], [89, 14, 4], [145.5, 20, 5.5], [179, 56.5, 8], [166, 97.5, 5], [103.5, 101, 3.5], [55.5, 77, 6.5]];
const LINK_ENDS: [number, number][] = [[31, 30.5], [89, 14], [146, 19.5], [177, 56], [166, 96.5], [104, 99], [58.5, 74.5]];

/** The picture on a front page: one target, one big dot linked to many small ones, or a map with pins. */
function Photo({ o, picked }: { o: Option; picked: boolean }) {
  const main = picked ? o.viv : o.tone; // a line in the colour with a faint (20%) fill of the same colour, like the other question illustrations
  return (
    <svg aria-hidden width={228} height={112} viewBox="0 0 228 112" style={{ display: "block", background: o.tint }}>
      {o.key === "focus" ? (
        <>
          {/* an aim target: a disc with two rings, a bullseye and four crosshair ticks */}
          <circle cx={114} cy={56} r={38} fill={main} fillOpacity={0.2} style={{ transition: "fill 300ms" }} />
          <g fill="none" stroke={main} strokeWidth={5} strokeLinecap="round" style={{ transition: "stroke 300ms" }}>
            <circle cx={114} cy={56} r={38} />
            <circle cx={114} cy={56} r={22} />
            <path d="M114 10 V28 M114 84 V102 M68 56 H86 M142 56 H160" />
          </g>
          <circle cx={114} cy={56} r={6} fill={main} fillOpacity={0.2} stroke={main} strokeWidth={4} style={{ transition: "fill 300ms, stroke 300ms" }} />
        </>
      ) : null}
      {o.key === "eco" ? (
        <g style={{ transition: "fill 300ms, stroke 300ms" }}>
          {/* a big dot in the middle, small dots scattered around it, each linked to it by a dashed line */}
          {LINK_ENDS.map(([x, y], k) => (
            <line key={k} x1={114} y1={56} x2={x} y2={y} stroke={main} strokeWidth={1.5} strokeDasharray="4 4" strokeLinecap="round" strokeOpacity={0.75} style={{ transition: "stroke 300ms" }} />
          ))}
          {SATELLITES.map(([x, y, r], k) => (
            <circle key={k} cx={x} cy={y} r={r - 1} fill={main} fillOpacity={0.2} stroke={main} strokeWidth={2} style={{ transition: "fill 300ms, stroke 300ms" }} />
          ))}
          {/* an opaque disc in the picture colour hides the ends of the links inside the centre */}
          <circle cx={114} cy={56} r={16} fill={o.tint} />
          <circle cx={114} cy={56} r={15.5} fill={main} fillOpacity={0.2} stroke={main} strokeWidth={3} style={{ transition: "fill 300ms, stroke 300ms" }} />
        </g>
      ) : null}
      {o.key === "geo" ? (
        <>
          {MAP_DOTS.map(([x, y], k) => (
            <circle key={k} cx={x + 2.5} cy={y + 2.5} r={2.5} fill={main} fillOpacity={picked ? 0.5 : 0.7} />
          ))}
          {/* the cities are map pins (the tip sits 12px below the old city dot, so each pin is centred on it) */}
          {([[44, 56], [118, 32], [196, 72]] as const).map(([cx, cy], k) => (
            <g key={k} transform={`translate(${cx} ${cy + 12})`}>
              <path d="M0 -1 C-3.5 -6.5 -8 -10.5 -8 -17 A8 8 0 0 1 8 -17 C8 -10.5 3.5 -6.5 0 -1 Z" fill={main} fillOpacity={0.2} stroke={main} strokeWidth={2.5} strokeLinejoin="round" style={{ transition: "fill 300ms, stroke 300ms" }} />
              <circle cx={0} cy={-17} r={2.6} fill="none" stroke={main} strokeWidth={2} style={{ transition: "stroke 300ms" }} />
            </g>
          ))}
        </>
      ) : null}
    </svg>
  );
}

function FrontPage({ o, i, picked, onTap }: { o: Option; i: number; picked: boolean; onTap: () => void }) {
  return (
    <div
      className="future-wrap absolute cursor-pointer"
      style={{ left: pageX(i), top: 0, width: PAPER_W, height: BOARD_H }}
      onClick={(e) => {
        // The labels under the page are part of the target; the page itself is the button.
        if (!(e.target as HTMLElement).closest("button")) onTap();
      }}
    >
      <button
        type="button"
        onClick={onTap}
        aria-pressed={picked}
        aria-label={`${o.name}, ${o.desc}, ${picked ? "picked" : "not picked"}`}
        className="future-page group absolute block overflow-hidden rounded-[6px] text-left outline-none transition-[transform,box-shadow,background-color] duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
        style={{
          left: 0,
          top: 14,
          width: PAPER_W,
          height: PAPER_H,
          backgroundColor: picked ? "#FFFDF4" : "#F6F3E8",
          ...({ "--lift": picked ? "-18px" : "0px", "--tilt": picked ? "0deg" : `${o.tilt}deg` } as React.CSSProperties),
          boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        }}
      >
        <span className="absolute block font-[family-name:var(--font-inter)] font-semibold uppercase leading-[normal] tracking-[0.14em] text-[#1F2A12]" style={{ left: 16, top: 14, fontSize: fs(11) }}>
          The Daily News
        </span>
        <span
          className="absolute block text-right font-[family-name:var(--font-inter)] font-semibold uppercase leading-[normal] tracking-[0.1em] transition-colors duration-300"
          style={{ left: 164, top: 14, width: 80, fontSize: fs(11), color: picked ? o.deep : "#95987D" }}
        >
          Year 5
        </span>
        <span aria-hidden className="absolute block bg-[#1F2A12]/80" style={{ left: 16, top: 34, width: 228, height: 2 }} />
        <span
          className="absolute block font-[family-name:var(--font-baloo)] font-medium transition-colors duration-300"
          style={{ left: 16, top: 46, width: 228, fontSize: fs(24), lineHeight: "105%", color: picked ? "#1F2A12" : "#4B5036" }}
        >
          {o.headline}
        </span>
        <span aria-hidden className="absolute block overflow-hidden rounded-[4px]" style={{ left: 16, top: 148, width: 228, height: 112 }}>
          <Photo o={o} picked={picked} />
        </span>
        {[228, 200, 228, 150].map((w, k) => (
          <span key={k} aria-hidden className="absolute block rounded-[2px] bg-[#D4D0BE]" style={{ left: 16, top: 272 + k * 11, width: w, height: 5 }} />
        ))}
      </button>

      <span
        className="absolute block text-center font-[family-name:var(--font-baloo)] font-medium leading-[normal] transition-colors duration-300"
        style={{ left: -20, top: 362, width: 300, fontSize: fs(24), color: picked ? "#1F2A12" : "#4B5036" }}
      >
        {o.name}
      </span>
      <span
        className="absolute block text-center font-[family-name:var(--font-inter)] leading-[normal] transition-colors duration-300"
        style={{ left: 0, top: 396, width: PAPER_W, fontSize: fs(17.3), color: picked ? o.deep : "#6B6F55" }}
      >
        {o.desc}
      </span>
    </div>
  );
}

export function QuestionFuture({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked. */
  initialPicked?: FutureKey | null;
  onContinue?: (picked: FutureKey) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: FutureKey) => void;
}) {
  const [picked, setPicked] = useState<FutureKey | null>(initialPicked ?? null);
  const tap = (k: FutureKey) => setPicked((p) => (p === k ? null : k));

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          Where do you see this business<br />in 5 years?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick the one that fits best.</p>

        {/* Padding with the same negative margin: the scroll wrapper clips whatever sticks out of it, so this leaves room for the glow without moving anything. */}
        <div className="max-w-full overflow-x-auto" style={{ margin: "-13px -48px -48px", padding: 48, zoom: BOARD_ZOOM }}>
          <div className="relative" style={{ width: BOARD_W, height: BOARD_H }}>
            {OPTIONS.map((o, i) => (
              <FrontPage key={o.key} o={o} i={i} picked={picked === o.key} onTap={() => tap(o.key)} />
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
