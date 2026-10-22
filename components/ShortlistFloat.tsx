"use client";

import { useEffect, useRef, useState } from "react";

import { CtaButton } from "@/components/CtaButton";
import type { ShortlistEntry } from "@/components/ShortlistDrawer";
import type { NameBrand } from "@/components/NameCard";

type ShortlistFloatProps = {
  items: ShortlistEntry[];
  /** The most names the shortlist can hold (FR-SHORT-1). */
  max: number;
  /** The look of a name (fill, colour, face): the same one its card has, so a name is dressed the same everywhere. */
  brandFor: (name: string, origin?: "Generated" | "Yours") => NameBrand;
  onRemove: (name: string) => void;
  /** "Add own name": adds a name the user typed, tagged "Yours" (FR-BRG-2). */
  onAddOwn?: (name: string) => void;
  /** "Compare": opens the compare screen with the picked names (not built yet). Needs at least two names (FR-SHORT-6). */
  onCompare?: () => void;
  /** The Compare screen is opening: "Start comparing" shows the loading state. */
  comparing?: boolean;
};

/** The wait, in milliseconds, between one part of the stack and the next when it opens. */
const STACK_STEP = 70;

/** How far above the previous one a newer flying chip sits: a pill (33px) plus the 8px gap of the open list. */
const CHIP_STEP = 41;

// Colours for the two sources, from the Figma frame "Frame 2" (node 147:2846).
const SOURCE = {
  Generated: { pill: "bg-[#E4E7CA] text-[#8F9A34]", dot: "bg-[#95987D]", icon: "text-[#95987D]" },
  Yours: { pill: "bg-[#DDE5EE] text-[#3E5B7D]", dot: "bg-[#3E5B7D]", icon: "text-[#3E5B7D]" },
} as const;

function RemoveIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" className={className} aria-hidden="true">
      <circle cx="6" cy="6" r="5.25" stroke="currentColor" strokeWidth="1" />
      <path d="M4.2 4.2l3.6 3.6M7.8 4.2L4.2 7.8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The shortlist as a floating stack at the bottom right of the window, from the Figma frame `Frame 2`
 * (node 147:2846): an "Add own name" dashed pill on top, then one pill per picked name, right aligned, each
 * with a small dot for its source (olive for Generated, blue for Yours). A remove cross shows to the left of
 * a pill when it is hovered or focused. The round button at the bottom (a down arrow) folds the stack away and back.
 * The design has no Compare button, so there is none here yet (FR-SHORT-6).
 */
export function ShortlistFloat({ items, max, brandFor, onRemove, onAddOwn, onCompare, comparing = false }: ShortlistFloatProps) {
  // The pill of a name: its pastel fill, colour and face.
  const pillLook = (name: string, origin: "Generated" | "Yours"): React.CSSProperties => {
    const b = brandFor(name, origin);
    return {
      backgroundColor: b.fill,
      color: b.color,
      fontFamily: b.fontFamily,
      fontWeight: b.fontWeight,
      letterSpacing: b.letterSpacing,
      textTransform: b.textTransform,
    };
  };
  // Folded when the screen first opens; the visitor opens it with the round button.
  const [open, setOpen] = useState(false);
  // When the stack opens its parts come in one by one, from the round button upwards, like cards being stacked:
  // the Compare button first, then the names from the oldest at the bottom to the newest, then the add field and the count.
  // Once that is over, a name added later just fades in on its own (no waiting for its turn).
  const [stagger, setStagger] = useState(true);
  useEffect(() => {
    if (!open || !stagger) return;
    const id = setTimeout(() => setStagger(false), (items.length + 4) * STACK_STEP + 600);
    return () => clearTimeout(id);
  }, [open, stagger, items.length]);
  const stackDelay = (step: number): React.CSSProperties =>
    ({ "--stack-delay": `${stagger ? step * STACK_STEP : 0}ms` }) as React.CSSProperties;
  const ref = useRef<HTMLElement>(null);
  // A name added while the stack is folded flies in: its chip shows above the round button and shrinks into it.
  // Names added close together do not replace each other: a newer chip sits a little above the older one (it keeps
  // that height until it is done, so the others do not jump when one leaves).
  const [flyers, setFlyers] = useState<{ id: number; entry: ShortlistEntry; offset: number }[]>([]);
  const seen = useRef({ count: items.length, id: 0 });
  useEffect(() => {
    if (items.length > seen.current.count && !open) {
      const added = items.slice(seen.current.count);
      setFlyers((current) => {
        let top = current.length ? Math.max(...current.map((f) => f.offset)) + CHIP_STEP : 0;
        const next = [...current];
        for (const entry of added) {
          seen.current.id += 1;
          next.push({ id: seen.current.id, entry, offset: top });
          top += CHIP_STEP;
        }
        return next;
      });
    }
    seen.current.count = items.length;
  }, [items, open]);

  // While the stack is open, taps and clicks outside it are caught before they reach the page: a click only folds the
  // stack away and nothing underneath reacts to it. Nothing covers the page, so hover effects keep working.
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => !!ref.current && !ref.current.contains(e.target as Node);
    const swallow = (e: Event) => {
      if (outside(e)) e.stopPropagation();
    };
    const swallowMouseDown = (e: Event) => {
      if (outside(e)) {
        e.stopPropagation();
        e.preventDefault(); // also keeps a field outside from taking focus
      }
    };
    const fold = (e: Event) => {
      if (!outside(e)) return;
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
    };
    const quiet = ["pointerdown", "pointerup", "mouseup", "touchstart", "touchend"] as const;
    for (const t of quiet) window.addEventListener(t, swallow, true);
    window.addEventListener("mousedown", swallowMouseDown, true);
    window.addEventListener("click", fold, true);
    return () => {
      for (const t of quiet) window.removeEventListener(t, swallow, true);
      window.removeEventListener("mousedown", swallowMouseDown, true);
      window.removeEventListener("click", fold, true);
    };
  }, [open]);
  const [ownName, setOwnName] = useState("");
  const addOwn = () => {
    const name = ownName.trim();
    if (!name) return;
    onAddOwn?.(name);
    setOwnName("");
  };


  return (
    <aside
      ref={ref}
      aria-label="Your shortlist"
      className="fixed bottom-11 right-8 z-30 flex flex-col items-end gap-2"
    >
      {/* The page fades back while the stack is open: a see-through layer in the page grey washes it out. It only paints (the
          pointer goes through it, so hover effects keep working; taps are caught separately, see above) and fades in and out. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-300 motion-reduce:transition-none"
        style={{ backgroundColor: "rgba(238, 241, 244, 0.28)", opacity: open ? 1 : 0 }}
      />

      {open && (
        <>
          {/* How many of the ten places are used, on top of the stack; its right edge lines up with the name pills (36px column + 8px gap = 44px). */}
          <p
            aria-live="polite"
            className="namegame-stack-in text-xs font-medium leading-4 text-[#95987D]"
            style={{ paddingRight: 44, ...stackDelay(items.length + 2) }}
          >
            {items.length} / {max}
          </p>
          {/* Gone once the shortlist is full: there is no room for another name. The row carries 8px of extra room on top of the stack gap, so it sits as far from the name pills as the Compare row does (16px). */}
          {items.length < max && (
            <div className="namegame-stack-in flex items-center justify-end gap-2 pl-1.5" style={{ marginBottom: 8, ...stackDelay(items.length + 1) }}>
              {/* A field for a name of your own, styled like the add-ending field of the Extension menu. The Add button shows inside it as soon as something is typed; Enter adds too. */}
              <div className="relative">
                <input
                  value={ownName}
                  onChange={(e) => setOwnName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addOwn())}
                  maxLength={40}
                  placeholder="Add own name"
                  aria-label="Add a name of your own"
                  className="rounded-[10px] border border-[#BBC190] bg-white py-1.5 pl-3 text-sm text-[#3F4636] outline-none placeholder:text-[#B3B6A3] focus:border-[var(--namegame-accent)]"
                  style={{ width: 152, paddingRight: ownName.trim() ? 48 : 12 }}
                />
                {ownName.trim() && (
                  <button
                    type="button"
                    onClick={addOwn}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium leading-[17px] text-[var(--namegame-accent-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
                  >
                    Add
                  </button>
                )}
              </div>
              {/* The plus, the source dots and the round button share one 36px column, so their centres line up. */}
              <span aria-hidden="true" className="flex h-7 items-center justify-center" style={{ width: 36 }}>
                <svg viewBox="0 0 8 8" fill="none" className="h-[10px] w-[10px] text-[#698CB5]">
                  <path d="M4 0.5v7M0.5 4h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </span>
            </div>
          )}

          {/* Only the list of names scrolls (on a short window); the rest of the stack never does, so pressing Compare cannot make a scrollbar show up. */}
          <ul className="namegame-scroll flex flex-col items-end gap-2 overflow-y-auto" // 16px of padding below (pulled back by the negative margin) holds the names while they rise in, so the list never counts
            // them as overflowing and no scrollbar flashes during the opening animation.
            style={{ maxHeight: "calc(100vh - 240px)", paddingBottom: 16, marginBottom: -16 }}>
            {[...items].reverse().map((item, k) => {
              const c = SOURCE[item.tag];
              return (
                <li
                  key={item.name}
                  className="namegame-stack-in group flex items-center justify-end gap-2 pl-1.5"
                  style={stackDelay(items.length - k)}
                >
                  <button
                    type="button"
                    onClick={() => onRemove(item.name)}
                    aria-label={`Remove ${item.name} from the shortlist`}
                    className={
                      "flex h-4 w-4 items-center justify-center opacity-0 transition-[opacity,transform] duration-150 hover:scale-125 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
                      c.icon
                    }
                  >
                    <RemoveIcon className="h-4 w-4" />
                  </button>
                  <span
                    className={
                      "flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-0.5 font-[family-name:var(--font-baloo)] text-[18px] font-medium leading-[29px] " +
                      c.pill
                    }
                    style={pillLook(item.name, item.tag)}
                  >
                    {item.name}
                    <span className="sr-only"> ({item.tag})</span>
                  </span>
                  <span aria-hidden="true" className="flex h-7 shrink-0 items-center justify-center" style={{ width: 36 }}>
                    <span className={"h-[7px] w-[7px] rounded-full " + c.dot} />
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* The bottom row: while the stack is open, a small Primary "Compare" button sits left of the round button. */}
      <div className="relative flex items-center justify-end gap-2" style={{ marginTop: 8 }}>
        {flyers.map((f) => (
          <span
            key={f.id}
            aria-hidden="true"
            onAnimationEnd={() => setFlyers((list) => list.filter((x) => x.id !== f.id))}
            className={
              "namegame-fly pointer-events-none absolute flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-0.5 font-[family-name:var(--font-baloo)] text-[18px] font-medium leading-[29px] " +
              SOURCE[f.entry.tag].pill
            }
            // Where the pill would be in the open list: its right edge 44px in from the stack edge (36px column + 8px gap) and 16px
            // above the bottom row. It lands in the middle of the round button (26px to the right, 34px + its height down).
            style={
              {
                ...pillLook(f.entry.name, f.entry.tag),
                right: 44,
                bottom: `calc(100% + 16px + ${f.offset}px)`,
                "--fly-x": "26px",
                "--fly-y": `${34 + f.offset}px`,
              } as React.CSSProperties
            }
          >
            {f.entry.name}
          </span>
        ))}
        {/* Read out to screen readers, since the chip above is only a picture of the change. */}
        <span role="status" className="sr-only">
          {flyers.length ? `${flyers[flyers.length - 1].entry.name} added to the shortlist` : ""}
        </span>
        {open && (
          <span className="namegame-stack-in inline-flex" style={stackDelay(0)}>
            <CtaButton
              size="small"
              onClick={onCompare}
              loading={comparing}
              disabled={items.length < 2}
              title={items.length < 2 ? "Add at least 2 names to compare" : undefined}
            >
              Start comparing
            </CtaButton>
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            if (!open) setStagger(true);
            setOpen(!open);
          }}
          aria-expanded={open}
          aria-label={open ? "Fold the shortlist away" : `Show the shortlist, ${items.length} names`}
          // Open: a white circle with an accent arrow and edge. Folded: an accent circle with a white arrow.
          style={{
            width: 36,
            height: 36,
            ...(open ? { backgroundColor: "#FFFFFF", color: "var(--namegame-accent)", border: "1.5px solid var(--namegame-accent)" } : {}),
          }}
          className={"flex shrink-0 items-center justify-center rounded-full bg-[var(--namegame-accent)] text-white transition-colors hover:bg-[var(--namegame-accent-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]" + (flyers.length ? " namegame-pulse" : "")}
        >
          {/* A down arrow while the stack is open (tap to fold it away), an up arrow while it is folded. */}
          <svg viewBox="0 0 14 14" fill="none" width={18} height={18} aria-hidden="true">
            <path
              d={open ? "M3 5.25l4 4 4-4" : "M3 8.75l4-4 4 4"}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </aside>
  );
}
