"use client";

import { useEffect, useRef, useState } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C1 (was screen 6) of the question gate (PRD Appendix A, "Which of these naming styles tastes right for your vision?",
 * pick up to 2), in the version the product owner picked: direction N "Mocktail glass" from the Figma section
 * "question6" (frame 268:140 and its neighbours). The five styles are cards on both sides of an empty glass. Each pick
 * fills the glass with the style's colour and adds the style's topping; two picks give two colours that blend from
 * the bottom (first pick) to the top (second pick) and two toppings (first on the left, second on the right).
 * Choosing Founder or origin opens a box for the founder and origin names (free text: never logged, PRD Appendix A).
 *
 * The style names, descriptions and examples are the PRD's. The toppings (Descriptive: blueberries on a pick,
 * Evocative: mint sprig, Invented: paper umbrella, Lexical: citrus slice, Founder or origin: purple striped straw),
 * the juice colours and the mix label are design choices. One pick is required, so Continue stays off until then (FR-Q-3).
 */

export type NamingKey = "desc" | "eve" | "inv" | "lex" | "fnd";

type Style = { key: NamingKey; name: string; desc: string; eg: string; tint: string; tone: string; deep: string; viv: string };

const STYLES: Style[] = [
  { key: "desc", name: "Descriptive", desc: "Says what the business does", eg: "e.g. TripAdvisor, PayPal", tint: "#E6EAF9", tone: "#A9B4E6", deep: "#34408A", viv: "#6F82DB" },
  { key: "eve", name: "Evocative", desc: "A real word that suggests a feeling", eg: "e.g. Amazon, Apple", tint: "#DDF0E6", tone: "#9BD1B3", deep: "#2F6B4A", viv: "#4FBF8B" },
  { key: "inv", name: "Invented", desc: "A new word that sounds right", eg: "e.g. Kodak, Hulu", tint: "#FCE8EF", tone: "#EDAAC2", deep: "#A8325C", viv: "#E8709E" },
  { key: "lex", name: "Lexical", desc: "Spelling play: blends, dropped vowels", eg: "e.g. Lyft, Reddit", tint: "#FAEFDC", tone: "#EDC88E", deep: "#8A5A1F", viv: "#F2A93B" },
  { key: "fnd", name: "Founder or origin", desc: "Tied to a person or a place", eg: "e.g. Ford, Patagonia", tint: "#EBE4F7", tone: "#C3B3E8", deep: "#52388A", viv: "#A275D0" },
];
const BY = Object.fromEntries(STYLES.map((s) => [s.key, s])) as Record<NamingKey, Style>;
const LEFT: NamingKey[] = ["desc", "eve", "inv"];
const RIGHT: NamingKey[] = ["lex", "fnd"];

// ---- colour helpers: the two shades blend through the hues between them (OKLCH), so opposite colours stay vivid and never go grey
type RGB = { r: number; g: number; b: number };
const hex = (h: string): RGB => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const toHex = (c: RGB) => "#" + [c.r, c.g, c.b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
const WHITE: RGB = { r: 1, g: 1, b: 1 };
const mix = (a: RGB, b: RGB, t: number): RGB => ({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const gam = (c: number) => {
  c = Math.max(0, Math.min(1, c));
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
};
const toLab = ({ r, g, b }: RGB) => {
  const lr = lin(r), lg = lin(g), lb = lin(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s };
};
const fromLab = ({ L, a, b }: { L: number; a: number; b: number }): RGB => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return { r: gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), g: gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), b: gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) };
};
const lchMix = (A: RGB, B: RGB, t: number): RGB => {
  const a = toLab(A), b = toLab(B);
  const ca = Math.hypot(a.a, a.b), cb = Math.hypot(b.a, b.b);
  const ha = Math.atan2(a.b, a.a), hb = Math.atan2(b.b, b.a);
  let dh = hb - ha;
  while (dh > Math.PI) dh -= 2 * Math.PI;
  while (dh < -Math.PI) dh += 2 * Math.PI;
  const C = ca + (cb - ca) * t, h = ha + dh * t;
  return fromLab({ L: a.L + (b.L - a.L) * t, a: C * Math.cos(h), b: C * Math.sin(h) });
};

/** Gradient stops of the liquid, top to bottom. One pick: its colour. Two picks: first pick at the bottom, second at the top, blended in between. */
function liquidStops(picks: Style[]): [number, RGB][] {
  const lt = (s: Style) => mix(hex(s.viv), WHITE, 0.22);
  const lb = (s: Style) => mix(hex(s.viv), hex(s.deep), 0.18);
  if (picks.length === 1) return [[0, lt(picks[0])], [0.38, hex(picks[0].viv)], [1, lb(picks[0])]];
  const [A, B] = picks;
  const out: [number, RGB][] = [[0, lt(B)], [0.08, hex(B.viv)]];
  for (let i = 1; i < 9; i++) out.push([0.08 + (i / 9) * 0.84, lchMix(hex(B.viv), hex(A.viv), i / 9)]);
  out.push([0.92, hex(A.viv)], [1, lb(A)]);
  return out;
}

// ---- glass geometry (local origin = centre of the opening; the SVG is 220 x 276 with the origin at (110, 80))
type Pt = [number, number];
const f3 = (v: number) => Math.round(v * 1000) / 1000;
const P = (p: Pt) => `${f3(p[0])} ${f3(p[1])}`;
const mirrorPts = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y]);
const revPts = (pts: Pt[]): Pt[] => [...pts].reverse();
const Cc = (s: Pt[]) => `C${P(s[1])} ${P(s[2])} ${P(s[3])}`;
const lerp2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cubicY = (p: Pt[], t: number) => {
  const u = 1 - t;
  return u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
};
const solveT = (p: Pt[], y: number) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (cubicY(p, m) < y) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const splitRight = (p: Pt[], t: number): Pt[] => {
  const a = lerp2(p[0], p[1], t), b = lerp2(p[1], p[2], t), c = lerp2(p[2], p[3], t), d = lerp2(a, b, t), e = lerp2(b, c, t), f = lerp2(d, e, t);
  return [f, e, c, p[3]];
};
const OUTER = "M-76 0 C-80 30 -86 56 -84 86 C-82 126 -70 152 -52 166 Q-44 174 -30 176 L30 176 Q44 174 52 166 C70 152 82 126 84 86 C86 56 80 30 76 0 Q0 22 -76 0 Z";
const IL1: Pt[] = [[-71, 0], [-75, 30], [-81, 56], [-79, 86]];
const IL2: Pt[] = [[-79, 86], [-77, 126], [-65, 150], [-49, 160]];
const YS = 16; // the liquid surface
const IL1r = splitRight(IL1, solveT(IL1, YS));
const LIQUID = `M${P(IL1r[0])} ${Cc(IL1r)} ${Cc(IL2)} Q-41 164 -28 164 L28 164 Q41 164 49 160 ${Cc(revPts(mirrorPts(IL2)))} ${Cc(revPts(mirrorPts(IL1r)))} Q0 ${YS + 22} ${P(IL1r[0])} Z`;
const BASEBAND = "M-49 160 Q-41 164 -28 164 L28 164 Q41 164 49 160 L52 166 Q44 174 30 176 L-30 176 Q-44 174 -52 166 Z";
const SURF_RX = Math.abs(IL1r[0][0]);
const BUBBLES: [number, number, number][] = [[-38, 62, 7.5], [-12, 112, 5], [30, 84, 9], [52, 128, 4.5], [-54, 126, 4], [6, 52, 3.5], [24, 138, 3], [-30, 150, 3.2]];

// ---- toppings, drawn upright from a planting point (0,0); up is -y
function leafPath(bx: number, by: number, len: number, hw: number, deg: number) {
  const th = (deg * Math.PI) / 180, ux = Math.cos(th), uy = Math.sin(th), nx = -uy, ny = ux;
  const tx = bx + len * ux, ty = by + len * uy, m = len / 2;
  return `M${bx} ${by} Q${f3(bx + m * ux + 2 * hw * nx)} ${f3(by + m * uy + 2 * hw * ny)} ${f3(tx)} ${f3(ty)} Q${f3(bx + m * ux - 2 * hw * nx)} ${f3(by + m * uy - 2 * hw * ny)} ${bx} ${by} Z`;
}
const MINT_LEAVES: [number, number, number, number, number, string][] = [[0.4, -8, 22, 6.6, -150, "#57B97D"], [0.4, -8, 22, 6.6, -30, "#3FA66B"], [1, -22, 20, 6, -145, "#3FA66B"], [1, -22, 20, 6, -35, "#57B97D"], [2, -37, 23, 6.8, -92, "#6FCB92"]];

function Mint() {
  return (
    <g>
      <path d="M0 44 Q-3 0 2 -40" fill="none" stroke="#3F7F53" strokeWidth={2} strokeLinecap="round" />
      {MINT_LEAVES.map(([bx, by, len, hw, deg, fill], i) => {
        const th = (deg * Math.PI) / 180;
        return (
          <g key={i}>
            <path d={leafPath(bx, by, len, hw, deg)} fill={fill} />
            <path d={`M${bx} ${by} L${f3(bx + 0.82 * len * Math.cos(th))} ${f3(by + 0.82 * len * Math.sin(th))}`} fill="none" stroke="#2F7F55" strokeOpacity={0.55} strokeWidth={0.9} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

function Umbrella() {
  return (
    <g>
      <path d="M0 46 L0 -34" stroke="#D9A27A" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M0 -59 L0 -66" stroke="#D9A27A" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M-28 -34 C-28 -51 -14 -59.5 0 -59.5 C14 -59.5 28 -51 28 -34 Q21 -27 14 -34 Q7 -27 0 -34 Q-7 -27 -14 -34 Q-21 -27 -28 -34 Z" fill="#E8709E" />
      <path d="M0 -59.5 L-14 -34 Q-21 -27 -28 -34 C-28 -51 -14 -59.5 0 -59.5 Z" fill="#F4A9C6" />
      <path d="M0 -59.5 L14 -34 Q21 -27 28 -34 C28 -51 14 -59.5 0 -59.5 Z" fill="#F4A9C6" />
      <circle cx={0} cy={-61} r={2.4} fill="#D9A27A" />
    </g>
  );
}

function Straw() {
  const w = 7, top = -60, len = 126;
  return (
    <g>
      <rect x={-w / 2} y={top} width={w} height={len} rx={3.5} fill="#fff" stroke="#CDB6E8" strokeWidth={0.8} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={-w / 2} y={top + 10 + i * 20} width={w} height={9} fill="#A275D0" />
      ))}
    </g>
  );
}

function Wheel() {
  const R = 15.2;
  return (
    <g>
      <circle r={21} fill="#F2A93B" />
      <circle r={18} fill="#FFF0C6" />
      {Array.from({ length: 8 }, (_, k) => {
        const a0 = ((k * 45 + 3.5) * Math.PI) / 180, a1 = (((k + 1) * 45 - 3.5) * Math.PI) / 180;
        return <path key={k} d={`M0 0 L${f3(R * Math.cos(a0))} ${f3(R * Math.sin(a0))} A${R} ${R} 0 0 1 ${f3(R * Math.cos(a1))} ${f3(R * Math.sin(a1))} Z`} fill="#F7BF55" />;
      })}
      <circle r={2.2} fill="#FFF0C6" />
    </g>
  );
}

function Berry({ cx, cy, r, rot }: { cx: number; cy: number; r: number; rot: number }) {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = ((-90 + k * 36) * Math.PI) / 180, rr = k % 2 === 0 ? 0.3 * r : 0.14 * r;
    pts.push(`${f3(cx + rr * Math.cos(a))} ${f3(cy - 0.12 * r + rr * Math.sin(a))}`);
  }
  const hx = f3(cx - 0.38 * r), hy = f3(cy - 0.4 * r);
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <circle cx={cx} cy={cy} r={r} fill="#4655B0" />
      <circle cx={f3(cx + 0.12 * r)} cy={f3(cy + 0.14 * r)} r={f3(0.82 * r)} fill="#3A479F" fillOpacity={0.55} />
      <ellipse cx={hx} cy={hy} rx={f3(0.28 * r)} ry={f3(0.18 * r)} fill="#fff" fillOpacity={0.45} transform={`rotate(-35 ${hx} ${hy})`} />
      <path d={`M${pts.join(" L")} Z`} fill="#232C70" />
    </g>
  );
}

/** Three blueberries on a pick that leans out of the glass (the product owner's version); the left slot is the mirror image. */
function Blueberries({ left }: { left: boolean }) {
  const s = left ? -1 : 1;
  const B: Pt[] = [[35.2, 6.6], [62.6, -14.8], [48.3, -4.6]];
  return (
    <g>
      <rect x={-41.8} y={-0.9} width={83.6} height={1.8} rx={0.9} fill="#959DCF" transform={`translate(${s * 48.5} -4.7) rotate(${s * -37.8})`} />
      {B.map(([x, y], i) => (
        <Berry key={i} cx={s * x} cy={y} r={10} rot={s * 14} />
      ))}
    </g>
  );
}

// Where the toppings stand: one pick right of the centre; two picks, the first on the left and the second on the right.
const SLOTS: Record<number, [number, number][]> = { 1: [[24, 10]], 2: [[-34, -14], [34, 14]] };

function Topping({ k, left }: { k: NamingKey; left: boolean }) {
  if (k === "eve") return <Mint />;
  if (k === "inv") return <Umbrella />;
  if (k === "fnd") return <Straw />;
  if (k === "desc") return <Blueberries left={left} />;
  return null;
}

/** The glass. The liquid rises when something is picked and drains when nothing is; the toppings drop in. */
function Glass({ picks }: { picks: Style[] }) {
  // Keep showing the last colours while the glass drains.
  const last = useRef<Style[]>([]);
  if (picks.length) last.current = picks;
  const shown = last.current;
  const filled = picks.length > 0;
  const stops = shown.length ? liquidStops(shown) : [];
  const surf = stops.length ? toHex(mix(stops[0][1], WHITE, 0.35)) : "#fff";
  const baseTint = stops.length ? toHex(mix(stops[stops.length - 1][1], WHITE, 0.1)) : "#fff";
  const slots = SLOTS[picks.length] ?? [];

  return (
    <svg aria-hidden width={220} height={276} viewBox="0 0 220 276" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id="naming-body" x1={-84} y1={0} x2={84} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#fff" stopOpacity={0.55} />
          <stop offset={0.14} stopColor="#fff" stopOpacity={0.2} />
          <stop offset={0.5} stopColor="#fff" stopOpacity={0.08} />
          <stop offset={0.86} stopColor="#fff" stopOpacity={0.2} />
          <stop offset={1} stopColor="#fff" stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id="naming-liquid" x1={0} y1={YS} x2={0} y2={164} gradientUnits="userSpaceOnUse">
          {stops.map(([o, c], i) => (
            <stop key={i} offset={o} stopColor={toHex(c)} />
          ))}
        </linearGradient>
        {/* The liquid is clipped by a box that slides up from the bottom of the glass. */}
        <clipPath id="naming-rise">
          <rect x={-90} y={-20} width={180} height={210} className="naming-rise" style={{ transform: filled ? "translateY(0)" : "translateY(210px)" }} />
        </clipPath>
      </defs>
      <g transform="translate(110 80)">
        <ellipse cx={0} cy={181} rx={64} ry={6} fill="#1F2A12" fillOpacity={0.2} style={{ filter: "blur(4px)" }} />
        <ellipse cx={0} cy={0} rx={76} ry={11} fill="#fff" fillOpacity={0.28} stroke="#B7C3D0" strokeWidth={1.5} />

        <g clipPath="url(#naming-rise)">
          <path d={BASEBAND} fill={baseTint} fillOpacity={0.45} />
          <path d={LIQUID} fill="url(#naming-liquid)" />
          <ellipse cx={0} cy={YS} rx={f3(SURF_RX)} ry={11} fill={surf} fillOpacity={0.85} />
          {BUBBLES.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeOpacity={0.6} strokeWidth={0.8} />
          ))}
          <g transform="translate(-34 56) rotate(-14)">
            <rect x={-13} y={-13} width={26} height={26} rx={4} fill="#fff" fillOpacity={0.24} stroke="#fff" strokeOpacity={0.65} strokeWidth={1} />
            <path d="M-8 -6 L-3 -9" stroke="#fff" strokeOpacity={0.8} strokeWidth={1.4} strokeLinecap="round" />
          </g>
          <g transform="translate(36 50) rotate(12)">
            <rect x={-12} y={-12} width={24} height={24} rx={4} fill="#fff" fillOpacity={0.24} stroke="#fff" strokeOpacity={0.65} strokeWidth={1} />
            <path d="M-7 -5 L-2 -8" stroke="#fff" strokeOpacity={0.8} strokeWidth={1.4} strokeLinecap="round" />
          </g>
        </g>

        {/* Toppings behind the front of the glass (all but the citrus slice). They stand where the slot of their position is. */}
        {picks.map((s, i) => {
          if (s.key === "lex") return null;
          const [x, lean] = slots[i];
          return (
            <g key={s.key + (lean < 0 ? "L" : "R")} className="naming-topping" style={{ transform: `translate(${x}px, 0px) rotate(${s.key === "desc" ? 0 : lean}deg)` }}>
              <Topping k={s.key} left={lean < 0} />
            </g>
          );
        })}

        <path d={OUTER} fill="url(#naming-body)" stroke="#B7C3D0" strokeWidth={1.5} strokeLinejoin="round" />
        <path d={BASEBAND} fill="#fff" fillOpacity={0.38} />
        <path d="M-49 160 Q-41 164 -28 164 L28 164 Q41 164 49 160" fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={1.1} strokeLinecap="round" />
        <path d="M-64 22 C-69 46 -73 68 -71 92" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" />
        <circle cx={-68} cy={106} r={2.2} fill="#fff" fillOpacity={0.7} />
        <path d="M66 36 C68 52 70 64 69 76" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={2.4} strokeLinecap="round" />

        {/* The citrus slice sits on the rim, in front of the glass. */}
        {picks.map((s, i) => {
          if (s.key !== "lex") return null;
          const [x, lean] = slots[i];
          return (
            <g key="lex" className="naming-topping" style={{ transform: `translate(${x}px, -2.3px) rotate(${lean > 0 ? 8 : -10}deg) scale(1.386)` }}>
              <Wheel />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function StyleCard({ s, picked, locked, onTap, extra }: { s: Style; picked: boolean; locked: boolean; onTap: () => void; extra?: React.ReactNode }) {
  // The card grows to hold extra content (the name box of Founder or origin) inside the same tinted card.
  const grown = picked && extra != null;
  return (
    <div
      className="relative rounded-[20px] transition-[background-color,box-shadow,opacity,height] duration-300"
      style={{
        width: 328,
        height: grown ? 156 : 74,
        backgroundColor: picked ? s.tint : "rgba(255,255,255,0.8)",
        boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        opacity: locked ? 0.45 : 1,
      }}
    >
      <button
        type="button"
        onClick={onTap}
        disabled={locked}
        aria-pressed={picked}
        aria-label={`${s.name}, ${s.desc}, ${s.eg}`}
        className="absolute left-0 top-0 block rounded-[20px] text-left outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)] enabled:cursor-pointer disabled:cursor-not-allowed"
        style={{ width: 328, height: 74 }}
      >
        <span aria-hidden className="absolute block rounded-full" style={{ left: 16, top: 23, width: 10, height: 10, backgroundColor: toHex(mix(hex(s.tone), hex(s.viv), 0.55)) }} />
        <span className="absolute block font-[family-name:var(--font-baloo)] text-lg font-medium leading-[28px] transition-colors duration-300" style={{ left: 43, top: 14, color: picked ? "#1F2A12" : "#4B5036" }}>
          {s.name}
        </span>
        <span className="absolute block font-[family-name:var(--font-inter)] text-xs leading-[15px] text-[#95987D]" style={{ right: 16, top: 21 }}>
          {s.eg}
        </span>
        <span className="absolute block font-[family-name:var(--font-inter)] text-[13px] leading-4 transition-colors duration-300" style={{ left: 43, top: 44, width: 269, color: picked ? s.deep : "#6B6F55" }}>
          {s.desc}
        </span>
      </button>
      {grown ? (
        <div className="absolute" style={{ left: 43, right: 16, top: 62 }}>
          {extra}
        </div>
      ) : null}
    </div>
  );
}

export function QuestionNaming({
  initialPicked,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked. The order is the pick order. */
  initialPicked?: NamingKey[];
  /** Founder and origin names are free text: the caller must never log them (PRD Appendix A). */
  onContinue?: (picked: NamingKey[], founderAndOrigin: string) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (picked: NamingKey[], founderAndOrigin: string) => void;
}) {
  const [order, setOrder] = useState<NamingKey[]>(initialPicked ?? []);
  const [names, setNames] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const full = order.length >= 2;
  const picks = order.map((k) => BY[k]);
  const hasFounder = order.includes("fnd");
  // With Founder or origin picked the names are needed, so Continue stays off until something is typed.
  const missingNames = hasFounder && names.trim() === "";

  const tap = (k: NamingKey) => setOrder((o) => (o.includes(k) ? o.filter((x) => x !== k) : o.length >= 2 ? o : [...o, k]));

  // Opening the box for the names puts the cursor in it.
  const wasFounder = useRef(hasFounder);
  useEffect(() => {
    if (hasFounder && !wasFounder.current) inputRef.current?.focus({ preventScroll: true });
    wasFounder.current = hasFounder;
  }, [hasFounder]);

  const nameBox = (
    <div>
      <label htmlFor="naming-founder" className="mb-[7px] block font-[family-name:var(--font-inter)] text-xs font-medium leading-[15px] text-[#52388A]">
        Type the founder and origin names to build on
      </label>
      <div className="relative">
        <input
          id="naming-founder"
          ref={inputRef}
          type="text"
          value={names}
          onChange={(e) => setNames(e.target.value)}
          maxLength={120}
          autoComplete="off"
          className="block h-12 w-full rounded-xl bg-white pl-[18px] pr-[150px] font-[family-name:var(--font-inter)] text-base text-[#1F2A12] caret-[#52388A] outline-none"
        />
        {names === "" ? (
          <span aria-hidden className="pointer-events-none absolute right-[18px] top-1/2 -translate-y-1/2 font-[family-name:var(--font-inter)] text-xs text-[#95987D]">
            founder, hometown
          </span>
        ) : null}
      </div>
    </div>
  );
  const card = (k: NamingKey) => <StyleCard key={k} s={BY[k]} picked={order.includes(k)} locked={full && !order.includes(k)} onTap={() => tap(k)} extra={k === "fnd" ? nameBox : undefined} />;

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          Which of these naming styles tastes right<br />for your vision?
        </h1>
        <p className="text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">Pick up to 2.</p>

        <div className="max-w-full overflow-x-auto" style={{ margin: "3px -48px -48px", padding: 48 }}>
          <div className="mx-auto grid items-start" style={{ width: 1000, gridTemplateColumns: "328px 344px 328px", height: 320 }}>
            <div className="flex flex-col" style={{ gap: 16, marginTop: 33 }}>
              {LEFT.map(card)}
            </div>

            {/* The glass in the middle, with the mix and the count under it. */}
            <div className="relative" style={{ height: 320 }}>
              <div aria-hidden className="pointer-events-none absolute rounded-full" style={{ left: 57, top: 7, width: 230, height: 300, backgroundColor: "rgba(216,223,231,0.7)", filter: "blur(52px)" }} />
              <div className="absolute" style={{ left: 62, top: -23 }}>
                <Glass picks={picks} />
              </div>
              <p className="absolute left-0 right-0 text-center font-[family-name:var(--font-baloo)] text-lg font-medium leading-[28px] text-[#1F2A12]" style={{ top: 275 }}>
                {picks.map((s) => s.name).join(" + ")}
              </p>
            </div>

            <div className="flex flex-col" style={{ gap: 16, marginTop: 33 }}>
              {RIGHT.map(card)}
            </div>
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {picks.length ? `${picks.map((s) => s.name).join(" and ")} picked.` : ""}
        </p>

        {order.length && !missingNames ? (
          <QuestionCta className="mt-7" onContinue={() => onContinue?.(order, hasFounder ? names.trim() : "")} onMore={() => onMore?.(order, hasFounder ? names.trim() : "")} />
        ) : (
          <button
            type="button"
            disabled
            className="mt-7 inline-flex cursor-not-allowed items-center justify-center rounded-[20px] bg-[#CDD3A0] px-12 py-3 font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white"
          >
            {order.length ? "Type the names to continue" : "Pick at least one to continue"}
          </button>
        )}
      </div>
    </QuestionFrame>
  );
}
