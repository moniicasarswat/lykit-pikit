"use client";

import { useRef, useState, type MouseEvent } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question C1 (was screen 1) of the question gate (PRD Appendix A, "Where does your brand sit?"), in the version the product
 * owner picked: direction F "Versus cards (tap a side)" from the Figma page "Question directions", with line icons.
 *
 * Tap rules: tap a side once for "leaning", tap it again for "very", tap it a third time to clear it. Tap VS for
 * "a bit of both" (tap it again to clear it). Picking a side clears VS and the other way round. There is no
 * "Not sure" and no skip, so Continue stays off until all five match-ups are answered (FR-Q-3).
 *
 * It is shown as an overlay: the screen behind it is lightened and blurred, and it cannot be tapped while the
 * overlay is open (FR-Q-4).
 */

type Side = "L" | "R" | "B";
export type MatchupAnswer = { side: Side; level: 1 | 2 } | null;

type Matchup = {
  left: { label: string; icon: IconName; tint: string };
  right: { label: string; icon: IconName; tint: string };
};

const MATCHUPS: Matchup[] = [
  { left: { label: "Playful", icon: "balloon", tint: "#FCE8EF" }, right: { label: "Serious", icon: "briefcase", tint: "#E6EAF9" } },
  { left: { label: "Affordable", icon: "tag", tint: "#FAEFDC" }, right: { label: "Premium", icon: "diamond", tint: "#EBE4F7" } },
  { left: { label: "Traditional", icon: "columns", tint: "#FBE6DD" }, right: { label: "Modern", icon: "bolt", tint: "#DDF1F3" } },
  { left: { label: "Warm", icon: "heart", tint: "#FAEFDC" }, right: { label: "Clinical", icon: "stethoscope", tint: "#DDF1F3" } },
  { left: { label: "Loud", icon: "megaphone", tint: "#FBE6DD" }, right: { label: "Calm", icon: "leaf", tint: "#DDF0E6" } },
];

/** The sample state shown in the Figma frame: three of five picked. Used by the /questions review page. */
export const FIGMA_SAMPLE_ANSWERS: MatchupAnswer[] = [
  { side: "L", level: 2 },
  { side: "R", level: 1 },
  null,
  { side: "L", level: 1 },
  null,
];

// ---- icons: exported from Figma as strokes in a colour per icon. The box is 26px; each icon sits inside it with the
// insets (top, right, bottom, left, in %) Figma gave it, and its stroke spills past the group by the "spill" percentages.
type IconName = "balloon" | "briefcase" | "tag" | "diamond" | "columns" | "bolt" | "heart" | "stethoscope" | "megaphone" | "leaf";
const ICON_BOX: Record<IconName, { inset: [number, number, number, number]; spill: [number, number] }> = {
  balloon: { inset: [15.38, 26.92, 3.85, 26.92], spill: [4.05, 7.08] },
  briefcase: { inset: [15.38, 15.38, 15.38, 15.38], spill: [4.72, 4.72] },
  tag: { inset: [19.23, 15.38, 15.38, 15.38], spill: [5, 4.72] },
  diamond: { inset: [15.38, 11.54, 11.54, 11.54], spill: [4.47, 4.25] },
  columns: { inset: [11.54, 11.54, 11.54, 11.54], spill: [4.25, 4.25] },
  bolt: { inset: [11.54, 15.38, 11.54, 15.38], spill: [4.25, 4.72] },
  heart: { inset: [19.23, 15.38, 19.23, 15.38], spill: [5.31, 4.72] },
  stethoscope: { inset: [15.38, 11.54, 11.54, 19.23], spill: [4.47, 4.72] },
  megaphone: { inset: [15.38, 11.54, 11.54, 11.54], spill: [4.47, 4.25] },
  leaf: { inset: [14.06, 15.38, 11.54, 15.38], spill: [4.39, 4.72] },
};

function Icon({ name }: { name: IconName }) {
  const S = 26;
  const { inset, spill } = ICON_BOX[name];
  const gx = (S * inset[3]) / 100;
  const gy = (S * inset[0]) / 100;
  const gw = S - gx - (S * inset[1]) / 100;
  const gh = S - gy - (S * inset[2]) / 100;
  const dx = (gw * spill[1]) / 100;
  const dy = (gh * spill[0]) / 100;
  return (
    <span aria-hidden className="relative block shrink-0 overflow-hidden" style={{ width: S, height: S }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/question-icons/${name}.svg`}
        alt=""
        draggable={false}
        className="absolute block max-w-none"
        style={{ left: gx - dx, top: gy - dy, width: gw + 2 * dx, height: gh + 2 * dy }}
      />
    </span>
  );
}

function Pips({ level }: { level: 1 | 2 }) {
  return (
    <span aria-hidden className="flex shrink-0 items-center gap-1">
      {[1, 2].map((n) => (
        <span
          key={n}
          className="block h-[10px] w-[10px] rounded-full border-[1.5px] border-[var(--namegame-accent)]"
          style={{ backgroundColor: n <= level ? "var(--namegame-accent)" : "#FFFFFF" }}
        />
      ))}
    </span>
  );
}

function SideCard({
  side,
  label,
  icon,
  tint,
  answer,
  onTap,
}: {
  side: "L" | "R";
  label: string;
  icon: IconName;
  tint: string;
  answer: MatchupAnswer;
  onTap: (e: MouseEvent<HTMLButtonElement>) => void;
}) {
  const picked = answer?.side === side;
  const level = picked ? answer!.level : 0;
  const status = picked ? (level === 2 ? "picked, very" : "picked, leaning") : "not picked";
  return (
    <button
      type="button"
      onClick={onTap}
      aria-pressed={picked}
      aria-label={`${label}, ${status}`}
      className={
        "flex h-[54px] min-w-0 flex-1 items-center gap-3 rounded-[20px] px-[18px] text-left transition-[background-color,box-shadow,transform] duration-300 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)] " +
        (side === "R" ? "flex-row-reverse text-right " : "") +
        (picked ? "" : "bg-white/80 hover:shadow-[0px_6px_14px_0px_rgba(41,51,20,0.14)] ")
      }
      style={{
        maxWidth: 290,
        backgroundColor: picked ? tint : undefined,
        boxShadow: picked ? "0px 6px 14px 0px rgba(41,51,20,0.14)" : "0px 4px 10px 0px rgba(41,51,20,0.05)",
        // No outline on a picked card (the tint and the shadow show it); the invisible border keeps every card the same size.
        border: "2.5px solid transparent",
      }}
    >
      <Icon name={icon} />
      <span
        className="font-[family-name:var(--font-baloo)] text-[21.2px] font-medium leading-[normal]"
        style={{ color: picked ? "#1F2A12" : "#6B6F55" }}
      >
        {label}
      </span>
      <span className="min-w-1 flex-1" />
      {picked ? <Pips level={answer!.level} /> : null}
    </button>
  );
}

function VsButton({ active, label, onTap }: { active: boolean; label: string; onTap: () => void }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-pressed={active}
      aria-label={`A bit of both: ${label}`}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-[family-name:var(--font-baloo)] text-[16px] font-bold leading-none transition-[background-color,border-color,color,transform] duration-300 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      style={{
        backgroundColor: active ? "var(--namegame-accent)" : "#F5F6EC", // idle: the ring colour at 20% over white, opaque
        borderColor: active ? "var(--namegame-accent)" : "#CDD3A0",
        color: active ? "#FFFFFF" : "#95987D",
      }}
    >
      VS
    </button>
  );
}

export function QuestionOverlay({
  initialAnswers,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked in the product. The review page starts from the Figma sample. */
  initialAnswers?: MatchupAnswer[];
  onContinue?: (answers: MatchupAnswer[]) => void;
  /** "Ask more questions please!": the visitor wants to answer more questions now. Not wired to anything yet. */
  onMore?: (answers: MatchupAnswer[]) => void;
}) {
  const [answers, setAnswers] = useState<MatchupAnswer[]>(initialAnswers ?? MATCHUPS.map(() => null));

  // Picking a card (the first and the second tap) releases a copy of its icon from the exact point of the tap: it blows up, floats up and fades out. Clearing a card (the third tap) does not.
  const stage = useRef<HTMLDivElement>(null);
  const burstId = useRef(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number; icon: IconName }[]>([]);
  const burst = (e: MouseEvent<HTMLButtonElement>, icon: IconName) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    // A keyboard press has no pointer position, so it starts from the middle of the card.
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.detail === 0 ? r.left + r.width / 2 : e.clientX;
    const py = e.detail === 0 ? r.top + r.height / 2 : e.clientY;
    const id = ++burstId.current;
    setBursts((b) => [...b, { id, x: px - box.left, y: py - box.top, icon }]);
  };

  // The third tap on a side clears it; the icon only blows up when a card is being picked, not when it is cleared.
  const clears = (i: number, side: "L" | "R") => answers[i]?.side === side && answers[i]?.level === 2;

  const tapSide = (i: number, side: "L" | "R") =>
    setAnswers((prev) => {
      const next = [...prev];
      const cur = prev[i];
      if (!cur || cur.side !== side) next[i] = { side, level: 1 };
      else if (cur.level === 1) next[i] = { side, level: 2 };
      else next[i] = null;
      return next;
    });

  const tapBoth = (i: number) =>
    setAnswers((prev) => {
      const next = [...prev];
      next[i] = prev[i]?.side === "B" ? null : { side: "B", level: 1 };
      return next;
    });

  const left = answers.filter((a) => a === null).length;
  const done = left === 0;

  return (
    <QuestionFrame labelledBy="question-heading">
      <div ref={stage} className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-8">
        <h1 id="question-heading" className="text-center font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[120%] text-[#1F2A12]">
          Where does your brand sit?
        </h1>

        <p className="flex flex-wrap items-center justify-center gap-1 text-center font-[family-name:var(--font-inter)] text-base font-normal text-[#95987D]">
          <span>Tap once for leaning, twice for very. Tap</span>
          <span
            aria-hidden
            className="flex h-[22px] w-[22px] items-center justify-center rounded-full border-[1.5px] border-[#CDD3A0] bg-[#F5F6EC] font-[family-name:var(--font-baloo)] text-[9.5px] font-bold text-[#95987D]"
          >
            VS
          </span>
          <span>for a bit of both.</span>
        </p>

        {/* The match-ups are drawn at 0.85x (zoom, so the space they take shrinks too). */}
        <div className="flex w-full max-w-[648px] flex-col gap-[10px]" style={{ zoom: 0.85, paddingTop: 33, paddingBottom: 33 }}>
          {MATCHUPS.map((m, i) => (
            <div key={m.left.label} className="flex items-center justify-center gap-[14px]">
              <SideCard side="L" {...m.left} answer={answers[i]} onTap={(e) => { if (!clears(i, "L")) burst(e, m.left.icon); tapSide(i, "L"); }} />
              <VsButton active={answers[i]?.side === "B"} label={`${m.left.label} or ${m.right.label}`} onTap={() => tapBoth(i)} />
              <SideCard side="R" {...m.right} answer={answers[i]} onTap={(e) => { if (!clears(i, "R")) burst(e, m.right.icon); tapSide(i, "R"); }} />
            </div>
          ))}
        </div>

        {bursts.map((b) => (
          <span
            key={b.id}
            aria-hidden
            className="namegame-icon-burst pointer-events-none absolute z-10"
            style={{ left: b.x - 13, top: b.y - 13 }}
            onAnimationEnd={() => setBursts((all) => all.filter((x) => x.id !== b.id))}
          >
            <Icon name={b.icon} />
          </span>
        ))}

        {done ? (
          <QuestionCta onContinue={() => onContinue?.(answers)} onMore={() => onMore?.(answers)} />
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center justify-center rounded-[20px] bg-[#CDD3A0] px-12 py-3 font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white"
          >
            {`Pick ${left} more to continue`}
          </button>
        )}
      </div>
    </QuestionFrame>
  );
}
