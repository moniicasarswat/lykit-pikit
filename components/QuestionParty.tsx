"use client";

import { useEffect, useRef, useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C2 (was screen 4) of the question gate (PRD Appendix A, "If your brand were a person walking into a party, how
 * would they act?", pick one), in the version the product owner picked: direction J "Party room" from the Figma
 * section "question4" (frames 227:122, 227:163, 227:208).
 *
 * The four guests wait in a queue. Tapping one sends it through to the party room: it travels
 * across with a motion trail, then the room lights up, the guest glows and confetti pops, and its place in the queue
 * is left empty. Tapping another guest swaps them; tapping the guest in the room (or its empty slot) sends it back.
 * One answer is required, so Continue stays off until a guest is in (FR-Q-3). The guests are coloured circles with an
 * icon that suits the personality: Phosphor Icons, duotone weight (MIT licence, https://github.com/phosphor-icons/core;
 * keep the licence notice when they are shipped). The Host has hand-heart, the Rebel hand-fist, the Wise Expert
 * lightbulb and the Entertainer mask-happy.
 */

export type PartyKey = "host" | "rebel" | "expert" | "entertainer";

type Guest = { key: PartyKey; name: string; desc: string; tint: string; tone: string; viv: string; deep: string };

const GUESTS: Guest[] = [
  { key: "host", name: "The Host", desc: "Making sure everyone is comfortable", tint: "#FCE8EF", tone: "#EDAAC2", viv: "#E8709E", deep: "#A8325C" },
  { key: "rebel", name: "The Rebel", desc: "Challenging the status quo", tint: "#E6EAF9", tone: "#A9B4E6", viv: "#6F82DB", deep: "#34408A" },
  { key: "expert", name: "The Wise Expert", desc: "The one people come to for advice", tint: "#DDF0E6", tone: "#9BD1B3", viv: "#4FBF8B", deep: "#2F6B4A" },
  { key: "entertainer", name: "The Entertainer", desc: "Making everyone laugh", tint: "#FAEFDC", tone: "#EDC88E", viv: "#F2A93B", deep: "#8A5A1F" },
];

// ---- icons (Phosphor, duotone): a faint fill layer and the outline
const ICONS: Record<PartyKey, [string, string]> = {
  host: [
    "M16,152H48v56H16a8,8,0,0,1-8-8V160A8,8,0,0,1,16,152ZM192.54,40A39.12,39.12,0,0,0,156,64a39.12,39.12,0,0,0-36.54-24C97.67,40,80,58.31,80,80c0,14.56,7,27.71,16.73,40H140a20,20,0,0,1,0,40h4l37.78-8.68C203.82,135.07,232,109.23,232,80,232,58.31,214.33,40,192.54,40Z",
    "M230.33,141.06a24.34,24.34,0,0,0-18.61-4.77C230.5,117.33,240,98.48,240,80c0-26.47-21.29-48-47.46-48A47.58,47.58,0,0,0,156,48.75,47.58,47.58,0,0,0,119.46,32C93.29,32,72,53.53,72,80c0,11,3.24,21.69,10.06,33a31.87,31.87,0,0,0-14.75,8.4L44.69,144H16A16,16,0,0,0,0,160v40a16,16,0,0,0,16,16H120a7.93,7.93,0,0,0,1.94-.24l64-16a6.94,6.94,0,0,0,1.19-.4L226,182.82l.44-.2a24.6,24.6,0,0,0,3.93-41.56ZM119.46,48A31.15,31.15,0,0,1,148.6,67a8,8,0,0,0,14.8,0,31.15,31.15,0,0,1,29.14-19C209.59,48,224,62.65,224,80c0,19.51-15.79,41.58-45.66,63.9l-11.09,2.55A28,28,0,0,0,140,112H100.68C92.05,100.36,88,90.12,88,80,88,62.65,102.41,48,119.46,48ZM16,160H40v40H16Zm203.43,8.21-38,16.18L119,200H56V155.31l22.63-22.62A15.86,15.86,0,0,1,89.94,128H140a12,12,0,0,1,0,24H112a8,8,0,0,0,0,16h32a8.32,8.32,0,0,0,1.79-.2l67-15.41.31-.08a8.6,8.6,0,0,1,6.3,15.9Z",
  ],
  rebel: [
    "M224,112v16a96,96,0,0,1-192,0V88a24,24,0,0,1,48,0V64a24,24,0,0,1,48,0,24,24,0,0,1,48,0V88h24A24,24,0,0,1,224,112Z",
    "M200,80H184V64a32,32,0,0,0-56-21.13A32,32,0,0,0,72.21,60.42,32,32,0,0,0,24,88v40a104,104,0,0,0,208,0V112A32,32,0,0,0,200,80ZM152,48a16,16,0,0,1,16,16V80H136V64A16,16,0,0,1,152,48ZM88,64a16,16,0,0,1,32,0v40a16,16,0,0,1-32,0ZM40,88a16,16,0,0,1,32,0v16a16,16,0,0,1-32,0Zm176,40a88,88,0,0,1-175.92,3.75A31.93,31.93,0,0,0,80,125.13a31.93,31.93,0,0,0,44.58,3.35,32.21,32.21,0,0,0,11.8,11.44A47.88,47.88,0,0,0,120,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,0-16H152a16,16,0,0,1-16-16V96h64a16,16,0,0,1,16,16Z",
  ],
  expert: [
    "M208,104a79.86,79.86,0,0,1-30.59,62.92A24.29,24.29,0,0,0,168,186v6a8,8,0,0,1-8,8H96a8,8,0,0,1-8-8v-6a24.11,24.11,0,0,0-9.3-19A79.87,79.87,0,0,1,48,104.45C47.76,61.09,82.72,25,126.07,24A80,80,0,0,1,208,104Z",
    "M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z",
  ],
  entertainer: [
    "M216,48v55.77C216,174.6,176.6,232,128,232S40,174.6,40,103.79V48a8,8,0,0,1,10.89-7.47C66,46.41,95.11,55.71,128,55.71s62-9.3,77.11-15.16A8,8,0,0,1,216,48Z",
    "M217,34.8a15.94,15.94,0,0,0-14.82-1.71C188.15,38.55,159.82,47.71,128,47.71S67.84,38.55,53.79,33.09A16,16,0,0,0,32,48v55.77c0,35.84,9.65,69.65,27.18,95.18,18.16,26.46,42.6,41,68.82,41s50.66-14.57,68.82-41C214.35,173.44,224,139.63,224,103.79V48A16,16,0,0,0,217,34.8Zm-9,69c0,32.64-8.66,63.23-24.37,86.13C168.54,211.9,148.79,224,128,224s-40.54-12.1-55.63-34.08C56.66,167,48,136.43,48,103.79V48c15.11,5.87,45.58,15.71,80,15.71S192.9,53.87,208,48v55.81Zm-18,18.87A8,8,0,1,1,178,133.33c-2.68-3-8.85-5.33-14-5.33s-11.36,2.34-14,5.33A8,8,0,1,1,138,122.66c5.71-6.38,16.14-10.66,26-10.66S184.25,116.28,190,122.66ZM92,128c-5.19,0-11.36,2.34-14,5.33A8,8,0,1,1,66,122.66C71.75,116.28,82.18,112,92,112s20.25,4.28,26,10.66A8,8,0,1,1,106,133.33C103.36,130.34,97.19,128,92,128Zm76.45,45.19a52.9,52.9,0,0,1-80.9,0A8,8,0,1,1,99.72,162.8a36.89,36.89,0,0,0,56.56,0,8,8,0,0,1,12.17,10.39Z",
  ],
};

// ---- geometry (px, from the Figma frame: a 1000 x 350 board)
// The board is drawn at BOARD_ZOOM (zoom, so the space it takes shrinks too); text sizes are divided by it so every word keeps its size on screen.
const BOARD_ZOOM = 0.8;
const fs = (px: number) => px / BOARD_ZOOM;
const BOARD_W = 824;
const BOARD_H = 350;
const ORB = 64; // guest circle in the queue
const ROOM = { x: 484, y: 6, w: 338, h: 338 }; // square
const IN_ORB = 120; // guest circle inside the room
const IN_CENTRE = { x: ROOM.x + ROOM.w / 2, y: ROOM.y + 130 };
const FLIGHT_MS = 700;
const CONFETTI = ["#F2C95C", "#EDAAC2", "#9BD1B3", "#A9B4E6", "#F0B49C"];
const FLOOR_DOTS: [number, number][] = [[40, 300], [80, 260], [135, 310], [200, 290], [257, 270], [298, 305], [60, 120], [284, 110]];
const CONFETTI_POINTS: [number, number][] = [[-1, -0.2], [-0.8, -0.9], [-0.4, -1], [0.1, -1.1], [0.6, -0.95], [1, -0.4], [0.85, 0.2], [-0.95, 0.25], [0.3, -0.6], [-0.3, -0.55], [1.1, -0.9], [-1.1, -0.7]];

const rowTop = (i: number) => 12 + i * 84;
const queueCentre = (i: number) => ({ x: 42, y: rowTop(i) + ORB / 2 });

function Orb({ g, size, glow, soft, style, className = "" }: { g: Guest; size: number; glow?: boolean; soft?: boolean; style?: React.CSSProperties; className?: string }) {
  return (
    <span
      aria-hidden
      className={"flex items-center justify-center rounded-full " + className}
      style={{
        width: size,
        height: size,
        backgroundColor: g.tint,
        ...(soft ? ({ "--orb-tone": g.tone } as React.CSSProperties) : {}),
        boxShadow: glow ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        ...style,
      }}
    >
      <svg aria-hidden width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} viewBox="0 0 256 256" fill={g.viv}>
        <path d={ICONS[g.key][0]} opacity={0.2} />
        <path d={ICONS[g.key][1]} />
      </svg>
    </span>
  );
}

export function QuestionParty({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nobody in the room. */
  initialPicked?: PartyKey | null;
  onContinue?: (picked: PartyKey) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: PartyKey) => void;
}) {
  const [inside, setInside] = useState<PartyKey | null>(initialPicked ?? null);
  // A guest on its way to the room: `go` flips on one frame after it appears, which starts the move.
  const [flight, setFlight] = useState<{ key: PartyKey; go: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (flight && !flight.go) {
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setFlight((f) => (f ? { ...f, go: true } : f))));
      return () => cancelAnimationFrame(id);
    }
  }, [flight]);

  const arrive = (key: PartyKey) => {
    window.clearTimeout(timer.current);
    setFlight(null);
    setInside(key);
  };

  const tap = (key: PartyKey) => {
    if (flight) return;
    if (inside === key) {
      setInside(null); // sends the guest back to the queue
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      arrive(key);
      return;
    }
    setInside(null);
    setFlight({ key, go: false });
    timer.current = window.setTimeout(() => arrive(key), FLIGHT_MS + 320);
  };

  const flying = flight ? GUESTS.find((g) => g.key === flight.key)! : null;
  const flyingIdx = flight ? GUESTS.findIndex((g) => g.key === flight.key) : -1;
  const lit = inside ? GUESTS.find((g) => g.key === inside)! : null;
  const accent = lit ?? flying;

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1
          id="question-heading"
          className="max-w-[900px] text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium text-[#1F2A12]"
          style={{ lineHeight: "120%" }}
        >
          If your brand were a person walking into<br />a party, how would they act?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick the one that fits best.</p>

        <div className="max-w-full overflow-x-auto" // Padding with the same negative margin: the scroll wrapper clips whatever sticks out of it, so this leaves room for the room's glow without moving anything.
        style={{ margin: "-13px -48px -48px", padding: 48, zoom: BOARD_ZOOM }}>
          <div className="relative" style={{ width: BOARD_W, height: BOARD_H }}>
            {/* the queue */}
            {GUESTS.map((g, i) => {
              const out = inside === g.key || flight?.key === g.key;
              const c = queueCentre(i);
              return (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => tap(g.key)}
                  aria-pressed={inside === g.key}
                  aria-label={`${g.name}, ${g.desc}, ${inside === g.key ? "in the party, tap to send back" : "tap to let into the party"}`}
                  className="party-row absolute block rounded-[20px] text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
                  style={{ left: 0, top: rowTop(i) - 4, width: 380, height: ORB + 8 }}
                >
                  {out ? (
                    <span aria-hidden className="absolute block rounded-full border-2 border-dashed" style={{ left: c.x - ORB / 2, top: 4, width: ORB, height: ORB, borderColor: g.tone }} />
                  ) : (
                    <Orb g={g} size={ORB} soft className="party-orb absolute transition-[transform,background-color] duration-300 hover:scale-105" style={{ left: c.x - ORB / 2, top: 4 }} />
                  )}
                  <span
                    className="absolute block font-[family-name:var(--font-baloo)] font-medium leading-[normal] text-[#1F2A12] transition-opacity duration-300"
                    style={{ left: 92, top: 4, opacity: out ? 0.35 : 1, fontSize: fs(18) }}
                  >
                    {g.name}
                  </span>
                  <span
                    className="absolute block font-[family-name:var(--font-inter)] leading-[normal] text-[#6B6F55] transition-opacity duration-300"
                    style={{ left: 92, top: 44, opacity: out ? 0.35 : 1, fontSize: fs(13) }}
                  >
                    {g.desc}
                  </span>
                </button>
              );
            })}

            {/* the party room */}
            <div
              className="absolute overflow-hidden transition-[background-color,box-shadow] duration-500"
              style={{
                left: ROOM.x,
                top: ROOM.y,
                width: ROOM.w,
                height: ROOM.h,
                borderRadius: 44,
                backgroundColor: lit ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.6)",
                // No border: a light glow in the guest's colour shows the room, brighter once a guest is in.
                boxShadow: lit ? `0px 0px 38px 8px ${lit.tone}99, 0px 10px 26px 0px rgba(41,51,20,0.08)` : flying ? `0px 0px 30px 4px ${flying.tone}80` : "0px 0px 28px 2px rgba(187,193,144,0.45)",
              }}
            >
              <span className="absolute left-0 top-4 block w-full text-center font-[family-name:var(--font-baloo)] font-medium text-[#95987D]" style={{ fontSize: fs(18) }}>The party</span>
              {FLOOR_DOTS.map(([x, y], i) => (
                <span
                  key={i}
                  aria-hidden
                  className="absolute block h-2 w-2 rounded-full transition-opacity duration-500"
                  style={{ left: x, top: y, backgroundColor: CONFETTI[i % 5], opacity: lit ? 0.7 : 0.25 }}
                />
              ))}

              {!lit && !flying ? (
                <span className="absolute left-0 block w-full text-center font-[family-name:var(--font-inter)] text-[#95987D]" style={{ top: 156, fontSize: fs(16) }}>
                  Tap a guest to let them in
                </span>
              ) : null}

              {lit ? (
                <button
                  type="button"
                  onClick={() => tap(lit.key)}
                  aria-label={`${lit.name} is in the party. Tap to send back.`}
                  className="namegame-cta-in absolute inset-0 block outline-none"
                >
                  <span
                    aria-hidden
                    className="absolute block rounded-full"
                    style={{ left: (ROOM.w - 300) / 2, top: 20, width: 300, height: 300, background: `radial-gradient(closest-side, ${lit.tone}B3, ${lit.tone}00)` }}
                  />
                  {CONFETTI_POINTS.map(([dx, dy], i) => (
                    <span
                      key={i}
                      aria-hidden
                      className={"absolute block " + (i % 2 ? "rounded-[2px]" : "rounded-full")}
                      style={{
                        left: ROOM.w / 2 + dx * 130 - 4,
                        top: 120 + dy * 100 - 4,
                        width: 8,
                        height: 8,
                        backgroundColor: CONFETTI[i % 5],
                        transform: i % 2 ? `rotate(${i * 23}deg)` : undefined,
                      }}
                    />
                  ))}
                  <Orb g={lit} size={IN_ORB} glow className="absolute" style={{ left: ROOM.w / 2 - IN_ORB / 2, top: 130 - IN_ORB / 2 }} />
                  <span className="absolute left-0 block w-full text-center font-[family-name:var(--font-baloo)] font-medium leading-[normal] text-[#1F2A12]" style={{ top: 206, fontSize: fs(18) }}>
                    {lit.name}
                  </span>
                  <span className="absolute left-0 block w-full text-center font-[family-name:var(--font-inter)] leading-[normal]" style={{ top: 252, color: lit.deep, fontSize: fs(13) }}>
                    {lit.desc}
                  </span>
                </button>
              ) : null}
            </div>

            {/* the guest on its way: a trail of fading copies follows it */}
            {flying
              ? [0, 1, 2, 3].map((k) => {
                  const from = queueCentre(flyingIdx);
                  const dx = IN_CENTRE.x - from.x;
                  const dy = IN_CENTRE.y - from.y;
                  const s = IN_ORB / ORB;
                  return (
                    <span
                      key={k}
                      aria-hidden
                      className="pointer-events-none absolute"
                      style={{
                        left: from.x - ORB / 2,
                        top: from.y - ORB / 2,
                        zIndex: 10 - k,
                        opacity: k === 0 ? 1 : 0.4 - k * 0.1,
                        transform: flight?.go ? `translate(${dx}px, ${dy}px) scale(${s})` : "none",
                        transition: `transform ${FLIGHT_MS}ms cubic-bezier(0.5, 0, 0.2, 1) ${k * 70}ms`,
                      }}
                    >
                      <Orb g={flying} size={ORB} glow={k === 0} />
                    </span>
                  );
                })
              : null}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {lit ? `${lit.name} is in the party.` : ""}
        </p>

        {inside ? (
          <QuestionCta className="mt-7" onContinue={() => onContinue?.(inside)} onMore={() => onMore?.(inside)} />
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
