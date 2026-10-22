import type { ReactNode } from "react";

/**
 * The small pieces the Compare screen is built from (docs/03-PRD-humanized.md section 6.11, FR-CMP-1 to FR-CMP-9),
 * drawn from the Figma frame `Compare screen · all cards in the Milletly card design` (node 404:89). They are exported
 * on their own so the demo page can show each one. Sample copy and the meters are not in the PRD: it defines bands
 * (FR-CMP-3), so a level of 1 to 3 here stands for the band's position, not a number the user sees.
 */

export type Level = 1 | 2 | 3;

const METER_COLOR: Record<Level, string> = { 3: "#8F9A34", 2: "#EDB254", 1: "#E8709E" };

/** Three small bars: how strong a score is (3 = the best band). */
export function Meter({ level, label }: { level: Level; label: string }) {
  return (
    <span role="img" aria-label={`${label}: ${level} of 3`} className="flex gap-[3px]">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          className="block h-1.5 w-[18px] rounded-[3px]"
          style={{ backgroundColor: i <= level ? METER_COLOR[level] : "#E3E6D6" }}
        />
      ))}
    </span>
  );
}

/** A label above a value (a meter or a pill): the unit of the facts grid on a card. */
export function Fact({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={"flex flex-col gap-1 " + className}>
      <span className="text-xs font-medium leading-[15px] text-[#95987D]">{label}</span>
      {children}
    </div>
  );
}

/** A rounded pill for a plain value: green for a length, grey for word commonality. */
export function ValuePill({ tone = "neutral", children }: { tone?: "good" | "neutral"; children: ReactNode }) {
  const style = tone === "good" ? "bg-[#E7EBC9] text-[#5C6620] text-xs leading-[15px]" : "bg-[#ECEEE3] text-[#4B5036] text-xs leading-[15px]";
  return <span className={"inline-block rounded-full px-[11px] py-[3px] font-medium " + style}>{children}</span>;
}

export type DomainStatus = "available" | "taken";

/** One full domain with its Free or Taken pill. Display only: no prices, no links (FR-CMP-4). */
export function DomainRow({ domain, status }: { domain: string; status: DomainStatus }) {
  const free = status === "available";
  return (
    <li className="flex items-center justify-between">
      <span className={"text-sm font-medium leading-[17px] " + (free ? "text-[#1B7A4B]" : "text-[#95987D]")}>{domain}</span>
      <span
        className={
          "rounded-lg border px-[9px] py-0.5 text-[11px] font-medium leading-[13px] " +
          (free ? "border-[#9BD1B3] bg-[#E3F4EA] text-[#1B7A4B]" : "border-[#F0F1F3] bg-[#F0F1F3] text-[#9AA0A6]")
        }
      >
        {free ? "Free" : "Taken"}
      </span>
    </li>
  );
}

/** The text button that checks one more ending (FR-CMP-5), aligned to the left of the card. */
export function CheckEndingButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start rounded text-[13px] font-medium leading-4 text-[var(--namegame-accent-dark)] outline-none hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
    >
      + Check another ending
    </button>
  );
}

export type NameLook = { fill: string; color: string };

/** A chip that picks a measure (Strongest fit, Easiest to say...): selecting it outlines the cards of the names that lead it. */
export function StandoutChip({ label, selected, onToggle }: { label: string; selected: boolean; onToggle?: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={
        "rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-medium leading-4 outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
        (selected
          ? "border-[var(--namegame-accent)] bg-[#EEF1DA] text-[var(--namegame-accent-dark)]"
          : "border-[#BBC190] bg-white text-[#4B5036] hover:bg-[#F1F3E6]")
      }
    >
      {label}
    </button>
  );
}
