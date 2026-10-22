"use client";

import { useEffect, useRef } from "react";

const PITCH = 12; // distance between bars, in px
const BARS = 64; // enough to fill a 760px box; extra bars are clipped
const PUSH_MS = 130; // one new level every 130ms, so the trail moves about 92px a second
const MIN = 4; // bar height in silence
const MAX = 28; // bar height at full level

/**
 * MADE-UP LEVELS. Stands in for the microphone until real audio is wired up: it "speaks" in
 * bursts of 0.35 to 1 second with short pauses, like words. Returns a function that gives the next
 * level, from 0 (silence) to 1 (loud), each time it is called.
 */
export function createFakeLevel(): () => number {
  // start with a short pause so the first marks to enter the empty box are quiet ones
  let speaking = false;
  let remaining = 500;
  let level = 0;
  return () => {
    remaining -= PUSH_MS;
    if (remaining <= 0) {
      speaking = !speaking;
      remaining = speaking ? 350 + Math.random() * 650 : 120 + Math.random() * 300;
    }
    const target = speaking ? 0.3 + 0.7 * Math.pow(Math.random(), 0.8) : 0.03 + 0.04 * Math.random();
    level += (target - level) * 0.55;
    return level;
  };
}

type VoiceMeterProps = {
  className?: string;
  /**
   * Called once every 130ms for the newest level, from 0 to 1. Leave it out to use made-up speech.
   * To use the real microphone later, pass a function that reads the current volume from a Web
   * Audio `AnalyserNode` (for example the RMS of `getByteTimeDomainData`, scaled to 0..1).
   */
  getLevel?: () => number;
};

/**
 * A voice-level trail for the input box while listening: each new level enters at the left edge
 * and travels to the right, like a train, so the bars read as a short history of what was said.
 * It fades out toward the right edge only.
 */
export function VoiceMeter({ className = "", getLevel }: VoiceMeterProps) {
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const levelFn = useRef(getLevel);
  levelFn.current = getLevel;

  useEffect(() => {
    const bars = barRefs.current;
    // null = nothing there yet. The box starts empty and the first level enters at the left edge.
    const levels: (number | null)[] = new Array(BARS).fill(null);
    const fake = createFakeLevel();
    const paint = (frac: number) => {
      for (let i = 0; i < BARS; i++) {
        const el = bars[i];
        if (!el) continue;
        const lv = levels[i];
        el.style.opacity = lv === null ? "0" : "1";
        el.style.height = `${(MIN + (lv ?? 0) * (MAX - MIN)).toFixed(1)}px`;
        // index 0 is the newest; it slides in from just off the left edge
        el.style.transform = `translate(${((i - 1 + frac) * PITCH).toFixed(2)}px, -50%)`;
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < BARS; i++) levels[i] = 0.15 + 0.5 * Math.abs(Math.sin(i * 0.45));
      paint(1);
      return;
    }

    let lastPush = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      while (now - lastPush >= PUSH_MS) {
        lastPush += PUSH_MS;
        levels.unshift(Math.min(1, Math.max(0, (levelFn.current ?? fake)())));
        levels.length = BARS;
      }
      paint((now - lastPush) / PUSH_MS);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // No fade on the left, where new levels enter; the trail fades out over the right 40%.
  const fade = "linear-gradient(to right, #000 0%, #000 60%, transparent 100%)";
  return (
    <div
      aria-hidden="true"
      className={"relative h-8 overflow-hidden " + className}
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    >
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            barRefs.current[i] = el;
          }}
          className="absolute left-0 top-1/2 w-[1.75px] rounded-full bg-[var(--namegame-accent)]"
          style={{ height: MIN, opacity: 0 }}
        />
      ))}
    </div>
  );
}
