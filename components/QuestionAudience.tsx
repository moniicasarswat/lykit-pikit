"use client";

import { useState, useSyncExternalStore } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question A2 (was screen 3) of the question gate (PRD Appendix A, "Who is your primary audience?", pick one or more), in the
 * version the product owner picked: direction K3 "Polaroids on a line" from the Figma section "question3 cards"
 * (media timeline: vinyl, cassette, CD, phone along an Older to Younger string, B2B on a string of its own).
 *
 * Tap a polaroid to pick it, tap again to clear it. Picking straightens the polaroid, fills its photo with colour and
 * turns the clothes pin olive. At least one must be picked, so Continue stays off until then (FR-Q-3). B2B is not an
 * age, so it hangs on its own string and is marked "not an age".
 *
 * Icons are Phosphor Icons, duotone weight (MIT licence, https://github.com/phosphor-icons/core). Keep the licence
 * notice when they are shipped.
 */

export type AudienceKey = "boomers" | "genx" | "millennials" | "genz" | "genalpha" | "genbeta" | "b2b";

type Audience = { key: AudienceKey; name: string; age: string; icon: IconName; tint: string; tone: string; viv: string; deep: string };

// The generations by birth year (the standard definitions). The polaroid shows the age range those years give in the
// current year, so the ranges move on by one every January (Gen Z is 14 to 29 in 2026 and 16 to 31 in 2028).
// A generation gets a polaroid only while some of its ages fall inside AGE_WINDOW, so Gen Alpha appears now (it is 2 to 13,
// shown as "Under 14") and Gen Beta appears in 2036, when its oldest turn 11; the Boomers drop out once the youngest passes 80 (2045).
const AGE_WINDOW = { min: 11, max: 80 };
const GENERATION_BASE: (Omit<Audience, "age"> & { from: number; to: number })[] = [
  { key: "boomers", name: "Boomers", from: 1946, to: 1964, icon: "vinyl", tint: "#EBE4F7", tone: "#C3B3E8", viv: "#9A7FD6", deep: "#52388A" },
  { key: "genx", name: "Gen X", from: 1965, to: 1980, icon: "cassette", tint: "#DDF1F3", tone: "#9AD0D8", viv: "#3FA7B5", deep: "#1F6670" },
  { key: "millennials", name: "Millennials", from: 1981, to: 1996, icon: "disc", tint: "#FAEFDC", tone: "#EDC88E", viv: "#F2A93B", deep: "#8A5A1F" },
  { key: "genz", name: "Gen Z", from: 1997, to: 2012, icon: "phone", tint: "#FCE8EF", tone: "#EDAAC2", viv: "#E8709E", deep: "#A8325C" },
  { key: "genalpha", name: "Gen Alpha", from: 2013, to: 2024, icon: "headset", tint: "#DDF0E6", tone: "#9BD1B3", viv: "#4FBF8B", deep: "#2F6B4A" },
  { key: "genbeta", name: "Gen Beta", from: 2025, to: 2039, icon: "sparkle", tint: "#FBE6DD", tone: "#F0B49C", viv: "#E8794F", deep: "#8F3C1D" },
];

/** The generations to show in a given year, each with its true age range: the youngest age is (year - last birth year), the oldest (year - first). A generation whose youngest members are below the window start reads "Under N" (Gen Alpha in 2026 is "Under 14"). */
function generationsFor(year: number): Audience[] {
  const out: Audience[] = [];
  for (const g of GENERATION_BASE) {
    const youngest = year - g.to;
    const oldest = year - g.from;
    if (oldest < AGE_WINDOW.min || youngest > AGE_WINDOW.max) continue;
    out.push({ ...g, age: youngest < AGE_WINDOW.min ? `Under ${oldest + 1}` : `${youngest} to ${oldest}` });
  }
  return out;
}

// The year comes from the visitor's clock. The page is also built ahead of time, so the first render uses a fixed year
// (the same on the server and in the browser) and the real year replaces it straight after.
const FALLBACK_YEAR = 2026;
const subscribeToYear = () => () => {};
const currentYear = () => new Date().getFullYear();
const fallbackYear = () => FALLBACK_YEAR;
const B2B: Audience = { key: "b2b", name: "B2B", age: "Other businesses", icon: "buildings", tint: "#E6EAF9", tone: "#A9B4E6", viv: "#6F82DB", deep: "#34408A" };

/** The state shown in the Figma frame with several picked. Used by the /questions review page. */
export const FIGMA_SAMPLE_AUDIENCE: AudienceKey[] = ["genz", "millennials", "b2b"];

// ---- icons (Phosphor, duotone): a faint fill layer and the outline
type IconName = "vinyl" | "cassette" | "disc" | "phone" | "headset" | "sparkle" | "buildings";
const ICONS: Record<Exclude<IconName, "headset">, [string, string]> = {
  vinyl: [
    "M128,32a96,96,0,1,0,96,96A96,96,0,0,0,128,32Zm0,120a24,24,0,1,1,24-24A24,24,0,0,1,128,152Z",
    "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm0-144a56.06,56.06,0,0,0-56,56,8,8,0,0,1-16,0,72.08,72.08,0,0,1,72-72,8,8,0,0,1,0,16Zm72,56a72.08,72.08,0,0,1-72,72,8,8,0,0,1,0-16,56.06,56.06,0,0,0,56-56,8,8,0,0,1,16,0Zm-40,0a32,32,0,1,0-32,32A32,32,0,0,0,160,128Zm-48,0a16,16,0,1,1,16,16A16,16,0,0,1,112,128Z",
  ],
  cassette: [
    "M168,168l24,32H64l24-32Zm8-80a24,24,0,1,0,24,24A24,24,0,0,0,176,88Zm-72,24a24,24,0,1,0-24,24A24,24,0,0,0,104,112Z",
    "M224,48H32A16,16,0,0,0,16,64V192a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48ZM80,192l12-16h72l12,16Zm144,0H196l-21.6-28.8A8,8,0,0,0,168,160H88a8,8,0,0,0-6.4,3.2L60,192H32V64H224V192ZM176,80H80a32,32,0,0,0,0,64h96a32,32,0,0,0,0-64ZM148.3,96a31.92,31.92,0,0,0,0,32H107.7a31.92,31.92,0,0,0,0-32ZM64,112a16,16,0,1,1,16,16A16,16,0,0,1,64,112Zm112,16a16,16,0,1,1,16-16A16,16,0,0,1,176,128Z",
  ],
  disc: [
    "M224,128a96,96,0,1,1-28.12-67.88l-45.25,45.25h0A32,32,0,1,0,160,128Z",
    "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm39.2,96a39.77,39.77,0,0,0-5.84-14l34.23-34.24a87.54,87.54,0,0,1,20,48.28ZM152,128a24,24,0,1,1-24-24A24,24,0,0,1,152,128Zm-24,88A88,88,0,1,1,184.28,60.4L150,94.64A40,40,0,1,0,167.2,136h48.43A88.11,88.11,0,0,1,128,216Z",
  ],
  phone: [
    "M192,56V200H64V56Z",
    "M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z",
  ],
  sparkle: [
    "M128,16L156,100L240,128L156,156L128,240L100,156L16,128L100,100Z",
    "M128,16L156,100L240,128L156,156L128,240L100,156L16,128L100,100ZM128,56L114,114L56,128L114,142L128,200L142,142L200,128L142,114Z",
  ],
  buildings: [
    "M136,32V216H40V85.35a8,8,0,0,1,3.56-6.66l80-53.33A8,8,0,0,1,136,32Z",
    "M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z",
  ],
};

// The VR headset is drawn with strokes (a faint body and lines of 14 in the 256 box), like a line icon: the visor with a notch for the nose, a head strap over the top, an ear tab on each side and a sensor slot.
const HEADSET_VISOR = "M60,90H196A24,24,0,0,1,220,114V150A36,36,0,0,1,184,186H158C150,186,146,180,142,174C136,164,120,164,114,174C110,180,106,186,98,186H72A36,36,0,0,1,36,150V114A24,24,0,0,1,60,90Z";
const HEADSET_LINES = ["M52,92V82A26,26,0,0,1,78,56H178A26,26,0,0,1,204,82V92", "M36,112L22,120V160L36,168", "M220,112L234,120V160L220,168", "M116,106H140"];

function Glyph({ name, size, color, opacity }: { name: IconName; size: number; color: string; opacity: number }) {
  if (name === "headset") {
    return (
      <svg aria-hidden width={size} height={size} viewBox="0 0 256 256" fill="none" style={{ opacity }}>
        <path d={HEADSET_VISOR} fill={color} opacity={0.2} />
        <g stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round">
          <path d={HEADSET_VISOR} />
          {HEADSET_LINES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </svg>
    );
  }
  const [fill, line] = ICONS[name];
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 256 256" fill={color} style={{ opacity }}>
      <path d={fill} opacity={0.2} />
      <path d={line} />
    </svg>
  );
}

// ---- geometry (px, from the Figma frame: a 1100 x 330 board)
const BOARD_H = 330;
const BOARD_ZOOM = 0.7; // the board is drawn at 0.7x
const LABEL_SIZE = 12 / BOARD_ZOOM; // Older, Younger and "not an age" show at 12px on screen
const AGE_SIZE = 13 / BOARD_ZOOM; // the age under each name shows at 13px on screen
const CARD_W = 176;
const CARD_H = 232;
const STRING_Y = 36; // where a string starts and ends
const STRING_SAG = 76; // control-point height: the strings sag by about 30px in the middle
const TILT = [-3, 2.5, -2, 3, -2.5, 2]; // unpicked tilt of each generation; B2B is -2
const STEP = 214; // distance between two polaroids on the main string

/** The board for n generations: the main string grows by one step per generation and B2B hangs on its own string after it (n = 4 is the Figma frame: strings 10 to 850 and 895 to 1090, board 1100 wide). */
function layoutFor(n: number) {
  const lastCx = 108 + (n - 1) * STEP;
  const main = { x0: 10, x1: lastCx + 100 };
  const side = { x0: main.x1 + 45, x1: main.x1 + 240 };
  return { main, side, boardW: side.x1 + 10, b2bCx: side.x0 + 97 };
}

/** Height of a string at a given x (the strings are cubic curves). */
function stringY(x: number, x0: number, x1: number) {
  let best = STRING_Y;
  let bestDist = Infinity;
  for (let t = 0; t <= 1; t += 0.002) {
    const m = 1 - t;
    const bx = m * m * m * x0 + 3 * m * m * t * (x0 + (x1 - x0) * 0.33) + 3 * m * t * t * (x0 + (x1 - x0) * 0.67) + t * t * t * x1;
    const by = m * m * m * STRING_Y + 3 * m * m * t * STRING_SAG + 3 * m * t * t * STRING_SAG + t * t * t * STRING_Y;
    const d = Math.abs(bx - x);
    if (d < bestDist) {
      bestDist = d;
      best = by;
    }
  }
  return best;
}

function Polaroid({
  a,
  cx,
  string,
  tilt,
  picked,
  onTap,
}: {
  a: Audience;
  cx: number;
  string: { x0: number; x1: number };
  tilt: number;
  picked: boolean;
  onTap: () => void;
}) {
  const top = stringY(cx, string.x0, string.x1) + 8;
  return (
    <button
      type="button"
      onClick={onTap}
      aria-pressed={picked}
      aria-label={`${a.name}, ${a.age}, ${picked ? "picked" : "not picked"}`}
      className="absolute block rounded-lg bg-white text-center outline-none transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      style={{
        left: cx - CARD_W / 2,
        top,
        width: CARD_W,
        height: CARD_H,
        transformOrigin: "50% 0",
        rotate: `${picked ? 0 : tilt}deg`,
        boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
      }}
    >
      {/* clothes pin */}
      <span
        aria-hidden
        className="absolute left-1/2 block h-9 w-[14px] -translate-x-1/2 rounded-[5px] shadow-[0_2px_4px_rgba(41,51,20,0.2)] transition-colors duration-300"
        style={{ top: -16, backgroundColor: picked ? "var(--namegame-accent)" : "#CDD3A0" }}
      >
        <span className="absolute left-0 top-4 block h-[2px] w-full bg-white/70" />
      </span>

      {/* photo */}
      <span
        className="absolute flex items-center justify-center overflow-hidden rounded-[4px] transition-colors duration-300"
        style={{ left: 12, top: 14, width: 152, height: 150, backgroundColor: picked ? a.tone : a.tint }}
      >
        <span
          className="flex h-[104px] w-[104px] items-center justify-center rounded-full transition-colors duration-300"
          style={{ backgroundColor: picked ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.6)" }}
        >
          <Glyph name={a.icon} size={68} color={picked ? a.viv : a.tone} opacity={1} />
        </span>
      </span>

      <span
        className="absolute left-0 block w-full font-[family-name:var(--font-baloo)] text-[25.7px] font-medium leading-7 transition-colors duration-300"
        style={{ top: 170, color: picked ? "#1F2A12" : "#4B5036" }}
      >
        {a.name}
      </span>
      <span
        className="absolute left-0 block w-full font-[family-name:var(--font-inter)] transition-colors duration-300"
        style={{ top: 200, fontSize: AGE_SIZE, lineHeight: "22px", color: picked ? a.deep : "#6B6F55" }}
      >
        {a.age}
      </span>

      {picked ? (
        <span
          aria-hidden
          className="namegame-cta-in absolute flex h-[34.3px] w-[34.3px] items-center justify-center rounded-full border-[2.5px] border-white text-[18.3px] font-semibold leading-none text-white"
          style={{ right: -8, top: 18, backgroundColor: a.viv }}
        >
          ✓
        </span>
      ) : null}
    </button>
  );
}

export function QuestionAudience({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked in the product. The review page starts from the Figma sample. */
  initialPicked?: AudienceKey[];
  onContinue?: (picked: AudienceKey[]) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: AudienceKey[]) => void;
}) {
  const [picked, setPicked] = useState<AudienceKey[]>(initialPicked ?? []);
  const year = useSyncExternalStore(subscribeToYear, currentYear, fallbackYear);
  const generations = generationsFor(year);
  const { main: MAIN, side: SIDE, boardW: BOARD_W, b2bCx } = layoutFor(generations.length);
  const toggle = (k: AudienceKey) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  const done = picked.length > 0;

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          Who is your primary audience?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Tap every generation that buys from you.</p>

        {/* The board is drawn at 0.7x (zoom, so the space it takes shrinks too). */}
        <div className="max-w-full overflow-x-auto" style={{ margin: "-3px -48px -48px", padding: 48, zoom: BOARD_ZOOM }}>
          <div className="relative" style={{ width: BOARD_W, height: BOARD_H }}>
            {/* the two strings: the time axis, and a short one for B2B */}
            <svg aria-hidden className="absolute left-0 top-0" width={BOARD_W} height={BOARD_H} fill="none">
              {[MAIN, SIDE].map((s) => (
                <path
                  key={s.x0}
                  d={`M${s.x0} ${STRING_Y} C${s.x0 + (s.x1 - s.x0) * 0.33} ${STRING_SAG} ${s.x0 + (s.x1 - s.x0) * 0.67} ${STRING_SAG} ${s.x1} ${STRING_Y}`}
                  stroke="#BBC190"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              ))}
              <path d={`M${MAIN.x1 + 3} 29 L${MAIN.x1 + 14} 36 L${MAIN.x1 + 3} 43 Z`} fill="#BBC190" />
            </svg>
            <span aria-hidden className="absolute font-[family-name:var(--font-inter)] font-medium text-[#95987D]" style={{ left: 10, top: 0, fontSize: LABEL_SIZE }}>
              Older
            </span>
            <span aria-hidden className="absolute text-right font-[family-name:var(--font-inter)] font-medium text-[#95987D]" style={{ right: BOARD_W - (MAIN.x1 + 14), top: 0, fontSize: LABEL_SIZE }}>
              Younger
            </span>
            <span
              aria-hidden
              className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#E6EAF9] px-4 py-1 font-[family-name:var(--font-inter)] font-medium text-[#34408A]"
              style={{ left: b2bCx, top: 12, fontSize: LABEL_SIZE }}
            >
              not an age
            </span>

            {generations.map((g, i) => (
              <Polaroid key={g.key} a={g} cx={108 + i * STEP} string={MAIN} tilt={TILT[i]} picked={picked.includes(g.key)} onTap={() => toggle(g.key)} />
            ))}
            <Polaroid a={B2B} cx={b2bCx} string={SIDE} tilt={-2} picked={picked.includes("b2b")} onTap={() => toggle("b2b")} />
          </div>
        </div>

        {done ? (
          <QuestionCta className="mt-7" onContinue={() => onContinue?.(picked)} onMore={() => onMore?.(picked)} />
        ) : (
          <button
            type="button"
            disabled
            className="mt-7 inline-flex cursor-not-allowed items-center justify-center rounded-[20px] bg-[#CDD3A0] px-12 py-3 font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white"
          >
            Pick at least one to continue
          </button>
        )}
      </div>
    </QuestionFrame>
  );
}
