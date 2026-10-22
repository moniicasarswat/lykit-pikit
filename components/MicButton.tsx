"use client";

import { useEffect, useRef } from "react";

export type MicButtonState = "default" | "hovered" | "listening";

type MicButtonProps = {
  /** True while the browser is listening. The mic icon turns into moving bars and the ring stops. */
  listening?: boolean;
  /**
   * Pins the button to one state, for showing all three side by side (the demo page).
   * Leave it out in the product: hover happens on its own and `listening` drives the rest.
   */
  previewState?: MicButtonState;
  /** A very light shadow, to sit beside a box that has one (the suggestions page note box). */
  softShadow?: boolean;
  onClick?: () => void;
  className?: string;
};

// --- The icon: a mic that morphs into three voice bars -------------------------------
// Drawn in a 24 x 24 box with a 1.75px line. The mic's capsule becomes the centre bar,
// the two ends of its U-shaped arc become the side bars, and the stem shrinks away.

const K = 0.5523; // circle-to-bezier constant
const MORPH_MS = 650;
const BAR_TICK_MS = 130; // how often the bars pick new random heights
const BAR_MIN = 6;
const BAR_MAX = 22;
const STILL_BARS = [10, 20, 14]; // left, centre, right; shown when motion is reduced
const BAR_X = [7.25, 12, 16.75]; // 1.75px bars with a 3px gap
const CAP = 0.875; // half the line width: the round cap sticks out this far past each end

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const n = (v: number) => v.toFixed(2);
const randomBars = () => STILL_BARS.map(() => BAR_MIN + Math.random() * (BAR_MAX - BAR_MIN));

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Pt = [number, number];

/**
 * A curve that turns at a steady rate, drawn as one cubic. It starts at (x, y) heading
 * `heading` (radians, 0 = right, PI/2 = down), has length `len` and bends by `bend` per unit of
 * length. With bend 0 it is a straight line, so the same shape can unbend smoothly.
 */
function turning(x: number, y: number, heading: number, len: number, bend: number): string {
  const end = heading + bend * len;
  const straight = Math.abs(bend) < 1e-4;
  const x1 = straight ? x + len * Math.cos(heading) : x + (Math.sin(end) - Math.sin(heading)) / bend;
  const y1 = straight ? y + len * Math.sin(heading) : y - (Math.cos(end) - Math.cos(heading)) / bend;
  const h = straight ? len / 3 : (4 / 3) * Math.tan(Math.abs(bend * len) / 4) * (1 / Math.abs(bend));
  const c1: Pt = [x + h * Math.cos(heading), y + h * Math.sin(heading)];
  const c2: Pt = [x1 - h * Math.cos(end), y1 - h * Math.sin(end)];
  return `M${n(x)} ${n(y)}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(x1)} ${n(y1)}`;
}

const ARC_R = 6.5; // radius of the mic's U-shaped arc
const ARC_LEN = (Math.PI / 2) * ARC_R; // each half of the U is a quarter circle

/** The path data for every part of the icon at morph position `t` (0 = mic, 1 = bars). */
function glyphPaths(t: number, heights: number[]) {
  // Each part has its own timing, so the shapes flow into each other instead of moving as one.
  const eCentre = ease(clamp01(t / 0.8));
  const eSides = ease(clamp01((t - 0.2) / 0.8));
  const eStem = ease(clamp01(t / 0.5));

  const centre = Math.max(heights[1] / 2 - CAP, 0);
  const w = lerp(3, 0, eCentre); // capsule half width, shrinking to a line
  const y0 = lerp(3, 12 - centre, eCentre);
  const y1 = lerp(14, 12 + centre, eCentre);
  const capsule =
    `M${n(12 - w)} ${n(y0 + w)}` +
    `C${n(12 - w)} ${n(y0 + w - K * w)} ${n(12 - K * w)} ${n(y0)} 12 ${n(y0)}` +
    `C${n(12 + K * w)} ${n(y0)} ${n(12 + w)} ${n(y0 + w - K * w)} ${n(12 + w)} ${n(y0 + w)}` +
    `L${n(12 + w)} ${n(y1 - w)}` +
    `C${n(12 + w)} ${n(y1 - w + K * w)} ${n(12 + K * w)} ${n(y1)} 12 ${n(y1)}` +
    `C${n(12 - K * w)} ${n(y1)} ${n(12 - w)} ${n(y1 - w + K * w)} ${n(12 - w)} ${n(y1 - w)}Z`;

  // Each side of the U unbends: it keeps its length at first, bends less and less, and
  // slides to its bar. The left half curls to the right, the right half to the left.
  const side = (barX: number, startX: number, curl: number, height: number) => {
    const half = Math.max(height / 2 - CAP, 0);
    return turning(
      lerp(startX, barX, eSides),
      lerp(11, 12 - half, eSides),
      Math.PI / 2,
      lerp(ARC_LEN, half * 2, eSides),
      lerp(curl / ARC_R, 0, eSides),
    );
  };
  return {
    capsule,
    left: side(BAR_X[0], 5.5, -1, heights[0]),
    right: side(BAR_X[2], 18.5, 1, heights[2]),
    stem: `M12 ${n(lerp(17.5, 12, eStem))}L12 ${n(lerp(21, 12, eStem))}`,
    stemOpacity: 1 - eStem,
  };
}

function MicGlyph({ listening }: { listening: boolean }) {
  const capsuleRef = useRef<SVGPathElement>(null);
  const leftRef = useRef<SVGPathElement>(null);
  const rightRef = useRef<SVGPathElement>(null);
  const stemRef = useRef<SVGPathElement>(null);
  const progress = useRef(listening ? 1 : 0);
  const heights = useRef([...STILL_BARS]);
  const target = useRef([...STILL_BARS]);

  useEffect(() => {
    const draw = () => {
      const p = glyphPaths(progress.current, heights.current);
      capsuleRef.current?.setAttribute("d", p.capsule);
      leftRef.current?.setAttribute("d", p.left);
      rightRef.current?.setAttribute("d", p.right);
      stemRef.current?.setAttribute("d", p.stem);
      stemRef.current?.setAttribute("stroke-opacity", String(p.stemOpacity));
    };
    const goal = listening ? 1 : 0;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progress.current = goal;
      heights.current = [...STILL_BARS];
      draw();
      return;
    }

    const timer = listening ? setInterval(() => (target.current = randomBars()), BAR_TICK_MS) : undefined;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const step = dt / MORPH_MS;
      progress.current =
        goal > progress.current ? Math.min(goal, progress.current + step) : Math.max(goal, progress.current - step);
      const aim = listening ? target.current : STILL_BARS;
      const k = Math.min(1, dt / 80);
      heights.current = heights.current.map((h, i) => h + (aim[i] - h) * k);
      draw();
      if (listening || progress.current !== goal) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (timer) clearInterval(timer);
    };
  }, [listening]);

  const first = glyphPaths(listening ? 1 : 0, STILL_BARS);
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-6 w-6 overflow-visible"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path ref={capsuleRef} d={first.capsule} />
      <path ref={leftRef} d={first.left} />
      <path ref={rightRef} d={first.right} />
      <path ref={stemRef} d={first.stem} strokeOpacity={first.stemOpacity} />
    </svg>
  );
}

/**
 * The microphone button, from the Figma mic in node 77:591: a white circle with a light-olive
 * edge, an olive icon and a soft shadow. Default shows the mic icon with a pulsing ring, Hovered
 * fills it with a light olive tint and darkens the edge, and the ring keeps pulsing (it also happens
 * on its own on hover). Listening turns the icon into three moving bars and drops the ring.
 * Tapping morphs the mic into the bars, and stopping morphs back.
 */
export function MicButton({ listening = false, previewState, softShadow = false, onClick, className = "" }: MicButtonProps) {
  const state: MicButtonState = previewState ?? (listening ? "listening" : "default");
  const isListening = state === "listening";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isListening}
      aria-label={isListening ? "Stop voice input" : "Start voice input"}
      className={
        "group relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
        // The edge is an inset shadow, not a border: borders snap to whole screen pixels.
        (state === "hovered"
          ? softShadow
            ? "bg-[#E6E9D2] text-[var(--namegame-accent)] shadow-[inset_0_0_0_1.75px_var(--namegame-accent),0_2px_6px_0_rgba(20,26,10,0.07)] "
            : "bg-[#E6E9D2] text-[var(--namegame-accent)] shadow-[inset_0_0_0_1.75px_var(--namegame-accent),0_14px_22px_0_rgba(20,26,10,0.26)] "
          : isListening
            ? softShadow
              ? "bg-[var(--namegame-accent)] text-white shadow-[0_1px_4px_0_rgba(20,26,10,0.035)] "
              : "bg-[var(--namegame-accent)] text-white shadow-[0_14px_22px_0_rgba(20,26,10,0.18)] "
            : softShadow
              ? "bg-white text-[var(--namegame-accent)] shadow-[inset_0_0_0_1px_#BBC190,0_1px_4px_0_rgba(20,26,10,0.035)] hover:bg-[#E6E9D2] hover:shadow-[inset_0_0_0_1.75px_var(--namegame-accent),0_2px_6px_0_rgba(20,26,10,0.07)] "
              : "bg-white text-[var(--namegame-accent)] shadow-[inset_0_0_0_1px_#BBC190,0_14px_22px_0_rgba(20,26,10,0.18)] hover:bg-[#E6E9D2] hover:shadow-[inset_0_0_0_1.75px_var(--namegame-accent),0_14px_22px_0_rgba(20,26,10,0.26)] ") +
        className
      }
    >
      {!isListening && (
        // A drawn circle, not a CSS border: borders snap to whole screen pixels, and the
        // ring has to match the mic icon's 1.75px line while it grows.
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="namegame-mic-ring pointer-events-none absolute inset-0 h-full w-full overflow-visible motion-reduce:hidden"
        >
          <circle
            cx="24"
            cy="24"
            r="23.1"
            fill="none"
            stroke="var(--namegame-accent)"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      <MicGlyph listening={isListening} />
    </button>
  );
}
