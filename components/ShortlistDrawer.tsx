"use client";

import { useEffect, useRef } from "react";

import { CtaButton } from "@/components/CtaButton";

export type ShortlistEntry = {
  name: string;
  /** FR-SHORT-1: every name is tagged "Generated" or "Yours". */
  tag: "Generated" | "Yours";
};

type ShortlistDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ShortlistEntry[];
  /** FR-SHORT-1: the shortlist holds up to 10 names. */
  max?: number;
  onRemove: (name: string) => void;
  onCompare?: () => void;
  onOwnName?: () => void;
};

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path d="M8.75 3l-4 4 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TAG_STYLE: Record<ShortlistEntry["tag"], string> = {
  Generated: "bg-[#E6E9D2] text-[#6B7326]",
  Yours: "bg-[#DCE6F2] text-[#3E5B7D]",
};

/**
 * The shortlist drawer, from the Figma frames `A · Stage with side shortlist` (node 87:884, closed)
 * and node 118:1845 (open). Closed, only a 30px edge tab shows at the right of the window. Open, a
 * 400px white panel slides out with the names (FR-SHORT-1, FR-SHORT-2), the "I have my own name"
 * link and the Compare button (FR-SHORT-6).
 */
export function ShortlistDrawer({
  open,
  onOpenChange,
  items,
  max = 10,
  onRemove,
  onCompare,
  onOwnName,
}: ShortlistDrawerProps) {
  const canCompare = items.length >= 2;
  const panelRef = useRef<HTMLDivElement>(null);

  // While the drawer is closed, its buttons are skipped by Tab and hidden from screen readers.
  // Set through the DOM because React 18 does not understand the "inert" attribute.
  useEffect(() => {
    if (panelRef.current) panelRef.current.inert = !open;
  }, [open]);

  // Escape closes the drawer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  return (
    <aside
      aria-label="Your shortlist"
      className={
        "fixed bottom-0 right-0 top-0 z-30 flex w-[400px] shadow-[-8px_0_24px_rgba(20,26,10,0.08)] transition-transform duration-300 ease-out motion-reduce:transition-none " +
        (open ? "translate-x-0" : "translate-x-[370px]")
      }
    >
      {/* The 30px edge tab: the whole thing when closed, a close handle when open. */}
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-label={open ? "Close shortlist" : `Open shortlist, ${items.length} of ${max}`}
        className={
          "flex w-[30px] shrink-0 flex-col items-center justify-center gap-3 text-[var(--namegame-accent-dark)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
          (open ? "bg-white hover:bg-[#F4F6EC]" : "bg-white/70 hover:bg-white")
        }
      >
        <ChevronIcon className={"h-3.5 w-3.5 transition-transform duration-300 " + (open ? "rotate-180" : "")} />
      </button>

      <div
        ref={panelRef}
        aria-hidden={!open}
        className="flex flex-1 flex-col gap-4 bg-white pb-8 pl-4 pr-7 pt-10"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-baloo)] text-2xl font-medium leading-8 text-[#141A0A]">
            Your shortlist
          </h2>
          <span className="text-sm font-medium text-[#95987D]">
            {items.length} of {max}
          </span>
        </div>

        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li
              key={item.name}
              className="flex items-center gap-2.5 rounded-xl bg-[#F4F6EC] py-2.5 pl-3.5 pr-3"
            >
              <span className="min-w-0 flex-1 truncate font-[family-name:var(--font-baloo)] text-xl font-medium leading-7 text-[#141A0A]">
                {item.name}
              </span>
              <span className={"rounded-md px-2 py-[3px] text-xs font-medium leading-4 " + TAG_STYLE[item.tag]}>
                {item.tag}
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.name)}
                aria-label={`Remove ${item.name} from the shortlist`}
                className="flex h-5 w-5 items-center justify-center rounded text-[#95987D] transition-colors hover:text-[#3F4636] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--namegame-accent)]"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        {/* A text-only version of the secondary button: the edge is switched off. */}
        <CtaButton variant="secondary" onClick={onOwnName} className="w-full !border-transparent !py-5">
          I have my own name
        </CtaButton>

        <div className="flex-1" />

        {!canCompare && (
          <p role="status" className="text-center text-sm leading-5 text-[#95987D]">
            Add at least 2 names to compare
          </p>
        )}
        <CtaButton onClick={onCompare} disabled={!canCompare} className="w-full">
          Compare names
        </CtaButton>
      </div>
    </aside>
  );
}
