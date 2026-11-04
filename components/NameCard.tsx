"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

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

const NAME_SIZE = 28; // the name's size in the header, in px
const NAME_MIN_SIZE = 13; // a long name shrinks to fit the header, but not below this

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
  /** The word the domain is built from when it is a prefix or suffix version of the name (the label under the name then shows it). */
  domainWord?: string;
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

// The dashed connector under (or over) the chips is as wide as the chips themselves, at most 164px (the width three chips fill) and at least 32px, with a small
// dip toward the header. It is left out when no ending is chosen, so there are no chips to connect.
const CONNECTOR_MAX = 164;
const CONNECTOR_MIN = 32;
const DIP_HALF = 11; // the dip is 22px wide and 10px deep (the line is 10px tall)

/**
 * The dashed connector as three pieces (line, dip, line), each starting its dash pattern at its right end, as in Figma. `y0` is the line's height in the 10px
 * box and `y1` the dip's; `dipX` is where the dip sits (null: the middle). For the full 164px width this draws exactly the Figma connector.
 */
function connectorPaths(w: number, y0: number, y1: number, dipX: number | null): string[] {
  const c = Math.min(Math.max(dipX ?? w / 2, 15), w - 15);
  const k = Math.min(27, c, w - c); // how far the middle piece reaches to each side of the dip
  const right = c + k;
  const left = c - k;
  const paths: string[] = [];
  if (w - right > 0.5) paths.push(`M${w},${y0} L${right},${y0}`);
  paths.push(`M${right},${y0} L${c + DIP_HALF},${y0} L${c},${y1} L${c - DIP_HALF},${y0} L${left},${y0}`);
  if (left > 0.5) paths.push(`M${left},${y0} L0,${y0}`);
  return paths;
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type ArrangementSpec = {
  /** Where the chips area (chips + dashed connector) attaches to the header */
  chipsArea: CSSProperties;
  /** True when the area hangs below the header, so the connector comes first */
  connectorFirst: boolean;
  /** The dashed connector: the line's height and the dip's height in its 10px box, and where the dip sits (null: the middle). See connectorPaths. */
  connector: { y0: number; y1: number; dipX: number | null };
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
    connector: { y0: 0, y1: 10, dipX: null },
    panel: { left: 114, top: "calc(100% + 23px)" },
    pointer: { left: 169.3, top: "calc(100% + 15.3px)" },
    rise: { chips: rise(RISE_PX, "bottom"), panel: rise(-RISE_PX, "top") },
  },
  "chips-below-right": {
    chipsArea: { left: 118, top: "calc(100% + 4px)" },
    connectorFirst: true,
    connector: { y0: 10, y1: 0, dipX: 59.11 },
    panel: { left: -50, bottom: "calc(100% + 23px)" },
    pointer: { left: 91.3, bottom: "calc(100% + 15.7px)" },
    rise: { chips: rise(-RISE_PX, "top"), panel: rise(RISE_PX, "bottom") },
  },
  "chips-above-right": {
    chipsArea: { left: 118, bottom: "calc(100% + 4px)" },
    connectorFirst: false,
    connector: { y0: 0, y1: 10, dipX: 59.11 },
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
  domainWord,
  className = "",
}: NameCardProps) {
  const statusRegionId = useId();
  // The connector is as wide as the chips on the row (see connectorPaths): measured from the chips, again once the fonts are in.
  const chipsRef = useRef<HTMLUListElement>(null);
  const [chipsWidth, setChipsWidth] = useState(CONNECTOR_MAX);
  const chipKey = domainChips.map((c) => c.suffix).join("|");
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const kids = Array.from(chipsRef.current?.children ?? []) as HTMLElement[];
      if (kids.length === 0) return;
      const total = kids.reduce((sum, k) => sum + k.offsetWidth, 0) + 6 * (kids.length - 1); // 6px between chips
      setChipsWidth(Math.max(CONNECTOR_MIN, Math.min(CONNECTOR_MAX, Math.round(total))));
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [chipKey, cardState]);
  // A long name shrinks to fit the header instead of ending in "...". An invisible copy of the name (the gauge) sits in the heading with the
  // same font, so its width is the name's true width at the current size; a ResizeObserver on it runs the fit again whenever that width changes
  // (the name's font arriving late, a change of name or style), so the fit never depends on timing. The size is scaled by (room / width) and
  // kept one pixel inside the room, so a name that overflows by a fraction of a pixel is not given an ellipsis. Not below NAME_MIN_SIZE: a name
  // that still does not fit then falls back to the ellipsis.
  const nameRef = useRef<HTMLHeadingElement>(null);
  const gaugeRef = useRef<HTMLSpanElement>(null);
  useIsomorphicLayoutEffect(() => {
    const el = nameRef.current;
    const gauge = gaugeRef.current;
    // The room for the name is the header's inner width (the heading itself is only as wide as its text, so it cannot say).
    const header = el?.parentElement?.parentElement;
    if (!el || !gauge || !header) return;
    const fit = () => {
      const pad = getComputedStyle(header);
      const room = header.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight) - 1;
      const width = gauge.offsetWidth;
      if (room <= 0 || width <= 0) return;
      const current = parseFloat(el.style.fontSize) || NAME_SIZE;
      const wanted = Math.min(NAME_SIZE, Math.max(NAME_MIN_SIZE, Math.floor(current * (room / width) * 10) / 10));
      if (Math.abs(wanted - current) > 0.05) el.style.fontSize = `${wanted}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(gauge);
    return () => observer.disconnect();
  }, [name]);
  const noChips = cardState === "ready" && domainChips.length === 0;
  const connectorWidth = cardState === "ready" ? chipsWidth : CONNECTOR_MAX;
  const spec = ARRANGEMENTS[arrangement];
  const fill = brand?.fill ?? accentColor ?? "#E4E7CA";
  const nameColor = brand?.color ?? "#8F9A34";
  // The name as a domain label, without an ending.
  const domainLabel = domainSlug(domainWord ?? name);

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
              ref={nameRef}
              className="relative max-w-full truncate text-[28px] font-bold leading-[38px]"
              style={{
                color: nameColor,
                fontFamily: brand?.fontFamily,
                fontWeight: brand?.fontWeight,
                letterSpacing: brand?.letterSpacing,
                textTransform: brand?.textTransform,
              }}
            >
              {name}
              <span ref={gaugeRef} aria-hidden="true" className="invisible absolute left-0 top-0 whitespace-nowrap">
                {name}
              </span>
            </h3>
            {/* The domain name under the name, without an ending (Inter Regular 14px). */}
            {domainLabel && (
              <p className="max-w-full truncate font-[family-name:var(--font-inter)] font-normal" style={{ fontSize: 14, lineHeight: "20px", color: nameColor }}>
                {/* "domain: " in a lighter shade of the name's colour (70 per cent of it over the card's fill), then the domain word in the full colour. The words are Inter light italic, 12px (the domain word is 14px). */}
                <span className="text-[12px] font-light italic" style={{ color: `color-mix(in srgb, ${nameColor} 70%, ${fill})` }}>domain: </span>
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
            <ul ref={chipsRef} className="-mx-px flex flex-wrap justify-center gap-1.5">
              {domainChips.map((chip) => (
                <DomainChipBadge key={chip.suffix} chip={chip} />
              ))}
            </ul>
          )}
        </div>

        {!noChips && (
          <svg
            aria-hidden="true"
            className="block shrink-0 self-center overflow-visible"
            width={connectorWidth}
            height="10"
            viewBox={`0 0 ${connectorWidth} 10`}
          >
            {connectorPaths(connectorWidth, spec.connector.y0, spec.connector.y1, spec.connector.dipX).map((d) => (
              <path key={d} d={d} fill="none" stroke="var(--namegame-accent)" strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" />
            ))}
          </svg>
        )}
      </div>

      {/* Reasons panel: 236px wide, 23px clear of the header. */}
      <div
        className="card-rise absolute z-20 w-[236px] rounded-2xl bg-white px-3 py-4 shadow-[0_14px_22px_-10px_rgba(20,26,10,0.18)]"
        style={{ ...spec.panel, ...spec.rise.panel }}
      >
        {/* -mr-1 for the same reason as the chip row: lines that fit in Figma can run ~1% wider here. */}
        <ul className="-mr-1 space-y-1.5 text-[12px] font-normal italic leading-[14.4px] text-[#95987D]">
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
