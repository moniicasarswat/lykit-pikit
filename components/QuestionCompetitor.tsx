"use client";

import { useEffect, useRef, useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question A3 (was screen 7) of the question gate (PRD Appendix A, "Compared to your biggest competitors, how do you want your
 * name to sound?", one bipolar slider from 1 to 5, starting at 3), in the version the product owner picked: direction
 * V8 "Knob + two frequencies" from the Figma section "question7" (frames 304:126, 309:89 and 309:128). A small knob
 * sets the value; above it a box shows two lines on one baseline and one scale, the competitors' steady wave and the
 * wave of your business: at 1 they have nearly the same rhythm, and the higher the value the more your wave's
 * wavelength and swing differ from the competitors'.
 *
 * Turn the knob by dragging it, press a number, or use the arrow keys, Home and End. A 3 is the middle and is sent as
 * "no lean" by the caller (PRD Appendix B note on screen 7). There is always an answer, so Continue is always on.
 *
 * The heading and the PRD wording of the two ends are from docs/03-PRD-humanized.md; the left description is the product
 * owner's shorter version ("part of this industry"), the subtitle and the legend ("Competitors", "Your business") are
 * design copy.
 */

const STEPS = [1, 2, 3, 4, 5] as const;
type Step = (typeof STEPS)[number];

// ---- colour: calm blue to loud pink, a deep version for texts and a light tint for the box
type RGB = [number, number, number];
const C0: RGB = [111, 130, 219]; // #6F82DB
const C1: RGB = [232, 112, 158]; // #E8709E
const D0: RGB = [52, 64, 138]; // #34408A
const D1: RGB = [168, 50, 92]; // #A8325C
const lerp = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB) => `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;
const t = (v: number) => (v - 1) / 4;
const colour = (v: number) => css(lerp(C0, C1, t(v)));
const deep = (v: number) => css(lerp(D0, D1, t(v)));
const tint = (v: number) => css(lerp(lerp(C0, C1, t(v)), [255, 255, 255], 0.84));

// ---- geometry (px). The Figma frame is 1000 x 390px; the board is cropped to the elements (x 96 to 904, y 34.5 to 364.5), so every x and y below is the Figma value minus that corner.
// The part of that frame that holds the elements (the end texts reach x 101 and 892, the knob numbers reach y 362).
const VIEW = { w: 808, h: 330 };
const BOX = { x: 224, y: 0, w: 360, h: 120 };
const KNOB = { cx: 404, cy: 273.8, ring: 107.2, face: 86.4, numberR: 72, pointerR: 29.5 };
const angle = (v: number) => -120 + 60 * (v - 1); // degrees from the top, clockwise
const at = (r: number, deg: number) => [KNOB.cx + r * Math.sin((deg * Math.PI) / 180), KNOB.cy - r * Math.cos((deg * Math.PI) / 180)] as const;

// ---- the two waves, in the box's own coordinates (x 16 to 344, baseline at y 60)
const X0 = 16;
const X1 = 344;
const BASE = 60;
const COMP_PERIOD = 82;
const COMP_AMP = 24;
// How far your wave strays from the competitors' per value: how much its wavelength and its swing change along the box. 1 and 5 are the Figma frames; 2 and 4 are in between.
const WAVELENGTH_VARIATION = [0, 0.15, 0.3, 0.45, 0.6];
const SWING_VARIATION = [0, 0.2, 0.35, 0.55, 0.8];
const BASE_SWING = [27, 25.5, 24, 24, 24];
const START_PHASE = [0.155, 0.25, 0.4, 0.4, 0.4];

function competitorsPath() {
  const pts: string[] = [];
  for (let x = 0; x <= X1 - X0; x += 2) pts.push(`${(X0 + x).toFixed(1)} ${(BASE - COMP_AMP * Math.sin((2 * Math.PI * x) / COMP_PERIOD)).toFixed(1)}`);
  return "M" + pts.join(" L");
}

function businessPoints(v: number): [number, number][] {
  const k = v - 1;
  const period = v === 1 ? 82.2 : COMP_PERIOD;
  let phase = START_PHASE[k];
  const pts: [number, number][] = [];
  for (let i = 0; i <= X1 - X0; i++) {
    const wl = period * (1 + WAVELENGTH_VARIATION[k] * Math.sin((2 * Math.PI * i) / 190 + 0.8));
    const amp = BASE_SWING[k] * (1 + SWING_VARIATION[k] * Math.sin((2 * Math.PI * i) / 150 + 2.1));
    if (i > 0) phase += (2 * Math.PI) / wl;
    const y = Math.max(-50, Math.min(50, amp * Math.sin(phase)));
    pts.push([X0 + i, BASE - y + (v === 1 ? 0.5 : 0)]);
  }
  return pts;
}
const toPath = (pts: [number, number][]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");
const COMPETITORS = competitorsPath();
const BUSINESS = STEPS.map((v) => businessPoints(v));
const MORPH_MS = 600;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function QuestionCompetitor({
  initialValue = 3,
  onContinue,
  onMore,
}: {
  /** The slider starts at 3 (PRD Appendix B note on screen 7). */
  initialValue?: Step;
  /** A 3 is the middle: the caller sends it as "no lean". */
  onContinue?: (value: Step) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (value: Step) => void;
}) {
  const [value, setValue] = useState<Step>(initialValue);
  const dragging = useRef(false);
  const knobArea = useRef<HTMLDivElement>(null);

  // Your business wave does not jump to the next one: every point of the line moves from the old wave to the new one, so the line bends into its new shape (0.6s; at once with reduced motion).
  const [shape, setShape] = useState<[number, number][]>(BUSINESS[initialValue - 1]);
  const shown = useRef<[number, number][]>(BUSINESS[initialValue - 1]);
  useEffect(() => {
    const from = shown.current;
    const to = BUSINESS[value - 1];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = to;
      setShape(to);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = ease(Math.min(1, (now - start) / MORPH_MS));
      const cur = to.map((p, i) => [p[0], from[i][1] + (p[1] - from[i][1]) * k] as [number, number]);
      shown.current = cur;
      setShape(cur);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const setFromPointer = (e: React.PointerEvent) => {
    const el = knobArea.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let deg = (Math.atan2(dx, -dy) * 180) / Math.PI; // from the top, clockwise
    deg = Math.max(-120, Math.min(120, deg));
    setValue((Math.round((deg + 120) / 60) + 1) as Step);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = (d: number) => setValue((v) => Math.max(1, Math.min(5, v + d)) as Step);
    if (e.key === "ArrowRight" || e.key === "ArrowUp") step(1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") step(-1);
    else if (e.key === "Home") setValue(1);
    else if (e.key === "End") setValue(5);
    else return;
    e.preventDefault();
  };

  const [px, py] = at(KNOB.pointerR, angle(value));
  const leftTitle = value === 1 ? deep(1) : "#1F2A12";
  const rightTitle = value === 5 ? deep(5) : "#1F2A12";

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          Compared to your biggest competitors, how do you want<br />your name to sound?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick a point on the scale.</p>

        {/* Padding with the same negative margin: the scroll wrapper clips the shadows, so this leaves room for them without moving anything. */}
        <div style={{ margin: "-20px -48px -48px", padding: 48 }}>
          <div className="relative mx-auto" style={{ width: VIEW.w, height: VIEW.h }}>
            {/* the two frequency lines, on one baseline and one scale */}
            <div
              aria-hidden
              className="absolute rounded-[20px] transition-colors duration-300 motion-reduce:transition-none"
              style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h, backgroundColor: tint(value), boxShadow: "0px 6px 14px 0px rgba(41,51,20,0.14)" }}
            >
              <svg width={BOX.w} height={BOX.h} viewBox={`0 0 ${BOX.w} ${BOX.h}`} className="block">
                <rect x={X0} y={BASE - 0.75} width={X1 - X0} height={1.5} fill="#1F2A12" fillOpacity={0.1} />
                <path d={COMPETITORS} fill="none" stroke="#95987D" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                <path d={toPath(shape)} fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" style={{ stroke: colour(value), transition: "stroke 300ms" }} />
              </svg>
            </div>
            <div aria-hidden className="absolute flex items-center justify-center gap-[22px] font-[family-name:var(--font-inter)] text-xs font-medium leading-[15px]" style={{ left: BOX.x, width: BOX.w, top: BOX.y + BOX.h + 12 }}>
              <span className="flex items-center gap-2 text-[#6B6F55]">
                <span className="block h-[2px] w-[22px] rounded-full bg-[#95987D]" />
                Competitors
              </span>
              <span className="flex items-center gap-2 transition-colors duration-300 motion-reduce:transition-none" style={{ color: deep(value) }}>
                <span className="block h-[3px] w-[22px] rounded-full transition-colors duration-300 motion-reduce:transition-none" style={{ backgroundColor: colour(value) }} />
                Your business
              </span>
            </div>

            {/* the knob */}
            <div
              ref={knobArea}
              role="slider"
              tabIndex={0}
              aria-label="How different your name sounds from your competitors"
              aria-valuemin={1}
              aria-valuemax={5}
              aria-valuenow={value}
              aria-valuetext={value === 1 ? "1, safe and familiar" : value === 5 ? "5, rebellious and disruptive" : `${value} of 5`}
              onKeyDown={onKey}
              onPointerDown={(e) => {
                dragging.current = true;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                setFromPointer(e);
              }}
              onPointerMove={(e) => dragging.current && setFromPointer(e)}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
              className="absolute cursor-grab touch-none rounded-full outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)] active:cursor-grabbing"
              style={{ left: KNOB.cx - 60, top: KNOB.cy - 60, width: 120, height: 120 }}
            >
              <span aria-hidden className="absolute block rounded-full" style={{ left: 60 - KNOB.ring / 2, top: 60 - KNOB.ring / 2, width: KNOB.ring, height: KNOB.ring, backgroundColor: "rgba(255,255,255,0.7)", boxShadow: "0px 8px 20px 0px rgba(41,51,20,0.14)" }} />
              <span aria-hidden className="absolute block rounded-full bg-white" style={{ left: 60 - KNOB.face / 2, top: 60 - KNOB.face / 2, width: KNOB.face, height: KNOB.face, boxShadow: "0px 3px 8px 0px rgba(41,51,20,0.1)" }} />
              <span
                aria-hidden
                className="absolute block rounded-full transition-[left,top,transform,background-color] duration-300 motion-reduce:transition-none"
                style={{ left: px - KNOB.cx + 60 - 1.9, top: py - KNOB.cy + 60 - 8.2, width: 3.8, height: 16.4, backgroundColor: colour(value), transform: `rotate(${angle(value)}deg)` }}
              />
              <span aria-hidden className="absolute left-0 right-0 text-center font-[family-name:var(--font-baloo)] text-[26px] font-bold leading-[42px] transition-colors duration-300 motion-reduce:transition-none" style={{ top: 60 - 21 + 1, color: deep(value) }}>
                {value}
              </span>
            </div>

            {/* the numbers around the knob */}
            {STEPS.map((k) => {
              const [nx, ny] = at(KNOB.numberR, angle(k));
              return (
                <button
                  key={k}
                  type="button"
                  tabIndex={-1}
                  aria-label={`Set to ${k}`}
                  onClick={() => setValue(k)}
                  className={"absolute flex h-8 w-8 items-center justify-center rounded-full font-[family-name:var(--font-inter)] text-[17.5px] leading-none transition-colors duration-300 motion-reduce:transition-none " + (k === value ? "font-semibold" : "font-normal text-[#95987D]")}
                  style={{ left: nx - 16, top: ny - 16, color: k === value ? deep(value) : undefined }}
                >
                  {k}
                </button>
              );
            })}

            {/* the two ends, either side of the knob */}
            <div className="absolute text-right" style={{ left: 0, width: 297, top: 276 }}>
              <p className="font-[family-name:var(--font-baloo)] text-lg font-normal leading-[26px] transition-colors duration-300 motion-reduce:transition-none" style={{ color: leftTitle }}>
                Safe and familiar
              </p>
              <p className="mt-[2px] font-[family-name:var(--font-inter)] text-[13px] leading-[17px] text-[#6B6F55]">We want to look like part of this industry</p>
            </div>
            <div className="absolute text-left" style={{ left: 511, width: 297, top: 276 }}>
              <p className="font-[family-name:var(--font-baloo)] text-lg font-normal leading-[26px] transition-colors duration-300 motion-reduce:transition-none" style={{ color: rightTitle }}>
                Rebellious and disruptive
              </p>
              <p className="mt-[2px] font-[family-name:var(--font-inter)] text-[13px] leading-[17px] text-[#6B6F55]">We want to sound alien to our competitors</p>
            </div>
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {value === 3 ? "3, the middle." : value === 1 ? "1, safe and familiar." : value === 5 ? "5, rebellious and disruptive." : `${value} of 5.`}
        </p>

        <QuestionCta className="mt-8" onContinue={() => onContinue?.(value)} onMore={() => onMore?.(value)} />
      </div>
    </QuestionFrame>
  );
}
