"use client";

import { useId, type CSSProperties } from "react";

import { LoadingBar } from "@/components/CtaButton";
import { FailedIcon } from "@/components/FailedIcon";

export type NameStyle =
  | "Descriptive"
  | "Compound"
  | "Blend"
  | "Evocative"
  | "Coined"
  | "Twisted"
  | "Regional";

export type CardState = "checking" | "ready" | "failed";

/** How one business name is dressed on its card, chosen to suit the business and the kind of name. */
export type NameBrand = {
  /** Light pastel tint of the text colour. */
  fill: string;
  /** Colour of the name and of the domain under it. */
  color: string;
  /** CSS font-family for the name only. */
  fontFamily?: string;
  fontWeight?: number;
  letterSpacing?: string;
  textTransform?: "uppercase" | "none";
};

export type DomainChip = {
  /** e.g. ".com", ".in", ".co.uk" */
  suffix: string;
  status: "available" | "taken";
};

/** Which side of the header the chips sit on; the reasons panel takes the opposite corner. */
export type NameCardArrangement = "chips-above-left" | "chips-below-right" | "chips-above-right";

export type NameCardProps = {
  name: string;
  style: NameStyle;
  /** Exactly three short reasons, each up to 90 characters. */
  reasons: [string, string, string];
  cardState: CardState;
  /** Only read when cardState is "ready". 2 to 5 chips. */
  domainChips?: DomainChip[];
  selected: boolean;
  onToggleSelect: () => void;
  /** Only called when cardState is "failed". */
  onRetryDomainCheck?: () => void;
  /** Overrides the header pill color. Defaults to light olive #E4E7CA. */
  accentColor?: string;
  /** A look for this name: pastel fill, text colour and a face for the name (not for the domain). Without it the card is light olive with Baloo 2. */
  brand?: NameBrand;
  /** Defaults to "chips-above-left". */
  arrangement?: NameCardArrangement;
  className?: string;
};

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 10.5L8 14.5L16 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The name as a domain label: lower case, "&" as "and", letters and digits only. */
function domainSlug(name: string): string {
  return name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
}

function DomainChipBadge({ chip }: { chip: DomainChip }) {
  const isAvailable = chip.status === "available";
  return (
    <li
      className={
        "inline-flex h-[27px] items-center rounded-md border px-2.5 text-sm font-medium " +
        (isAvailable
          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
          : "border-gray-300 bg-gray-100 text-[#A9B1BC]")
      }
    >
      <span>{chip.suffix}</span>
      <span className="sr-only">{isAvailable ? "Available" : "Taken"}</span>
    </li>
  );
}

type ArrangementSpec = {
  /** Where the chips area (chips + dashed connector) attaches to the header */
  chipsArea: CSSProperties;
  /** True when the area hangs below the header, so the connector comes first */
  connectorFirst: boolean;
  /** Dashed connector in a 164 x 10 box, dipping toward the header. Three pieces
   *  (line, dip, line), each starting its dash pattern at its right end, as in Figma. */
  connectorPaths: string[];
  panel: CSSProperties;
  /** Positioned on the card, not inside the panel, so the panel covers its inner half. */
  pointer: CSSProperties;
  /** Where the chips area and the reasons panel rise from when a new batch pops in: from behind the header (see .card-rise in globals.css). */
  rise: { chips: CSSProperties; panel: CSSProperties };
};

// How a part rises out of the name box: it starts `y` px toward the header (and a little smaller) and grows from the edge nearest the header.
const RISE_PX = 60;
const rise = (y: number, origin: "top" | "bottom") => ({ "--rise-y": `${y}px`, "--rise-origin": `center ${origin}` }) as CSSProperties;

// The header outline with a round notch (radius 16) cut from its top-right corner, centred 10px in from the
// right edge and 10px down. The two ends of the cut are rounded with a 3px radius. Header size is fixed at 300 x 86.
const NOTCHED_HEADER =
  "path('M16 0H274.51Q277.51 0 275.9 2.4A16 16 0 0 0 297.5 24.13Q300 22.49 300 25.49V70A16 16 0 0 1 284 86H16A16 16 0 0 1 0 70V16A16 16 0 0 1 16 0Z')";

// Offsets are relative to the header (300x86, at the card's own origin) and
// mirror the "NameCard (arrangements)" component set in Figma. "100%" is the
// header's height; the chips area sits 4px off the header's edge and the reasons panel 23px.
const ARRANGEMENTS: Record<NameCardArrangement, ArrangementSpec> = {
  "chips-above-left": {
    chipsArea: { left: -30, bottom: "calc(100% + 4px)" },
    connectorFirst: false,
    connectorPaths: ["M164,0 L109,0", "M109.01,0 L93,0 L82,10 L71.04,0 L55,0", "M55,0 L0,0"],
    panel: { left: 114, top: "calc(100% + 23px)" },
    pointer: { left: 169.3, top: "calc(100% + 15.3px)" },
    rise: { chips: rise(RISE_PX, "bottom"), panel: rise(-RISE_PX, "top") },
  },
  "chips-below-right": {
    chipsArea: { left: 118, top: "calc(100% + 4px)" },
    connectorFirst: true,
    connectorPaths: [
      "M164,10 L123.19,10",
      "M123.18,10 L70.11,10 L59.11,0 L48.15,10 L40.81,10",
      "M40.81,10 L0,10",
    ],
    panel: { left: -50, bottom: "calc(100% + 23px)" },
    pointer: { left: 91.3, bottom: "calc(100% + 15.7px)" },
    rise: { chips: rise(-RISE_PX, "top"), panel: rise(RISE_PX, "bottom") },
  },
  "chips-above-right": {
    chipsArea: { left: 118, bottom: "calc(100% + 4px)" },
    connectorFirst: false,
    connectorPaths: [
      "M164,0 L123.19,0",
      "M123.18,0 L70.11,0 L59.11,10 L48.15,0 L40.81,0",
      "M40.81,0 L0,0",
    ],
    panel: { left: -50, top: "calc(100% + 23px)" },
    pointer: { left: 121.3, top: "calc(100% + 15.3px)" },
    rise: { chips: rise(RISE_PX, "bottom"), panel: rise(-RISE_PX, "top") },
  },
};

/**
 * Three-piece card: a header pill (the anchor), a chips area (domain chips
 * plus a dashed connector) attached to one edge of it, and a reasons panel
 * with a solid pointer on the opposite corner. `arrangement` picks the sides.
 */
export function NameCard({
  name,
  style,
  reasons,
  cardState,
  domainChips = [],
  selected,
  onToggleSelect,
  onRetryDomainCheck,
  accentColor,
  brand,
  arrangement = "chips-above-left",
  className = "",
}: NameCardProps) {
  const statusRegionId = useId();
  const spec = ARRANGEMENTS[arrangement];
  const fill = brand?.fill ?? accentColor ?? "#E4E7CA";
  const nameColor = brand?.color ?? "#8F9A34";
  // The name as a domain label, without an ending.
  const domainLabel = domainSlug(name);

  return (
    // The chip row and reasons panel sit outside this element's own box
    // (above and below the header, overhanging its sides). Give this card
    // extra surrounding space in any layout so they don't collide with siblings.
    <div className={"relative w-[300px] font-[family-name:var(--font-inter)] " + className}>
      {/* Header pill: the business name. Positioning anchor for everything else.
          Select toggle (FR-CARD-2): the whole header is the button. A picked card has a round notch
          cut out of its top-right corner with a check badge sitting in it, so the state does not rely
          on colour alone. The notch is a clip-path on the fill (the header is a fixed 300 x 86); the
          shadow is a separate layer so the clip does not cut it. The notch also shows on hover and
          focus, with an empty badge, as the hint that the header can be picked. */}
      <div className="card-name relative z-10 h-[86px] font-[family-name:var(--font-baloo)]">
        <button
          type="button"
          onClick={onToggleSelect}
          aria-pressed={selected}
          aria-label={(selected ? "Remove " : "Pick ") + name}
          className="peer absolute inset-0 z-[3] rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
        />
        <div aria-hidden="true" className="absolute inset-0 rounded-2xl shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]" />
        <div
          aria-hidden="true"
          className={
            "absolute inset-0 rounded-2xl transition-opacity duration-200 " +
            (selected ? "opacity-0" : "opacity-100 peer-hover:opacity-0 peer-focus-visible:opacity-0")
          }
          style={{ backgroundColor: fill }}
        />
        <div
          aria-hidden="true"
          className={
            "absolute inset-0 transition-opacity duration-200 " +
            (selected ? "opacity-100" : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100")
          }
          style={{ backgroundColor: fill, clipPath: NOTCHED_HEADER }}
        />
        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center px-8 text-center">
          <div className="flex min-w-0 flex-col items-center">
            <h3
              className="max-w-full truncate text-[28px] font-bold leading-[38px]"
              style={{
                color: nameColor,
                fontFamily: brand?.fontFamily,
                fontWeight: brand?.fontWeight,
                letterSpacing: brand?.letterSpacing,
                textTransform: brand?.textTransform,
              }}
            >
              {name}
            </h3>
            {/* The domain name under the name, without an ending (Inter Regular 14px). */}
            {domainLabel && (
              <p className="max-w-full truncate font-[family-name:var(--font-inter)] font-normal" style={{ fontSize: 14, lineHeight: "20px", color: nameColor }}>
                {domainLabel}
              </p>
            )}
          </div>
        </div>
        <span
          aria-hidden="true"
          className={
            "pointer-events-none absolute -right-0.5 -top-0.5 z-[2] flex h-6 w-6 items-center justify-center rounded-full border border-[#6EE7B7] bg-[#ECFDF5] transition-opacity duration-200 " +
            (selected ? "opacity-100" : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100")
          }
        >
          {selected && (
            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
              <path
                d="M6.7 12.3L10.4 16.4L17.3 8.8"
                stroke="#047857"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      </div>

      {/* Chips area: chips and the dashed connector stacked 12px apart, with the
          connector on the side nearest the header. No background of its own (the white fill
          and shadow on this frame are switched off in Figma). */}
      <div
        className={
          "card-rise absolute flex w-[212px] gap-3 px-6 py-2 " +
          (spec.connectorFirst ? "flex-col-reverse" : "flex-col")
        }
        style={{ ...spec.chipsArea, ...spec.rise.chips }}
      >
        <div aria-live="polite" id={statusRegionId}>
          {cardState === "checking" && (
            // The same wavy bar as the loading buttons, across the width the chips will fill. The words stay for screen readers.
            <div className="relative h-6 text-[var(--namegame-accent)]">
              <span className="sr-only">Checking domains</span>
              <LoadingBar inset="inset-x-0" />
            </div>
          )}

          {cardState === "failed" && (
            // An orange failed mark and a green text button; the sentence stays for screen readers and as a tooltip.
            <div className="flex h-6 items-center justify-between" title="Couldn't check domains">
              <span className="flex items-center gap-1.5">
                <FailedIcon />
                <span className="text-sm font-medium leading-5 text-[#E8870E]">Failed</span>
              </span>
              <span className="sr-only">Couldn&apos;t check domains.</span>
              <button
                type="button"
                onClick={onRetryDomainCheck}
                className="rounded text-sm font-semibold leading-5 text-[var(--namegame-accent-dark)] outline-none hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
              >
                Retry
              </button>
            </div>
          )}

          {cardState === "ready" && (
            // -mx-px: the browser sets Inter a fraction wider than Figma, and the
            // three sample chips fill the 164px row exactly there.
            <ul className="-mx-px flex flex-wrap justify-center gap-1.5">
              {domainChips.map((chip) => (
                <DomainChipBadge key={chip.suffix} chip={chip} />
              ))}
            </ul>
          )}
        </div>

        <svg
          aria-hidden="true"
          className="block shrink-0 overflow-visible"
          width="164"
          height="10"
          viewBox="0 0 164 10"
        >
          {spec.connectorPaths.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="var(--namegame-accent)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          ))}
        </svg>
      </div>

      {/* Reasons panel: 236px wide, 23px clear of the header. */}
      <div
        className="card-rise absolute z-20 w-[236px] rounded-2xl bg-white px-3 py-4 shadow-[0_14px_22px_-10px_rgba(20,26,10,0.18)]"
        style={{ ...spec.panel, ...spec.rise.panel }}
      >
        {/* -mr-1 for the same reason as the chip row: lines that fit in Figma can run ~1% wider here. */}
        <ul className="-mr-1 space-y-1.5 text-sm font-normal italic leading-[16.8px] text-[#95987D]">
          {reasons.map((reason, i) => (
            <li key={i} className="flex gap-2">
              <CheckIcon className="h-4 w-4 shrink-0 text-[#047857]" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
      {/* Pointer: drawn after the panel and at the same level, in the same white with no shadow of its own,
          so the tip reads as part of the panel. Both sit above the header (z-10) so the header's shadow
          does not tint the tip. The 45 degree square is centred on the panel's edge; the panel padding
          keeps its inner half clear of the text. */}
      <div
        aria-hidden="true"
        className="card-rise absolute z-20 h-4 w-4 rotate-45 rounded-sm bg-white"
        style={{ ...spec.pointer, ...spec.rise.panel }}
      />
    </div>
  );
}
