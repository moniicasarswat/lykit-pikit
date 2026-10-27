"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { CtaButton } from "@/components/CtaButton";

// ---------------------------------------------------------------------------------------------
// Filter choices. The seven naming styles are from FR-STY-1; the endings are the universal set
// from FR-DOM-2. The business types, the length range and the "Show more" list are placeholders
// from the Figma menu (page "Filter panel suggestions") and are not in the PRD.
// ---------------------------------------------------------------------------------------------
const BUSINESS_TYPES = ["Bakery", "Homestay", "Café", "Salon", "Boutique", "Tech startup", "Consulting"];
const MORE_BUSINESS_TYPES = ["Restaurant", "Gym", "Clinic", "Online store", "Bookshop"];
const STYLES = ["Descriptive", "Compound", "Blend", "Evocative", "Coined", "Twisted", "Regional"];
// A few of the most common countries for now; the full list and search come later.
const REGIONS = ["India", "United States", "United Kingdom", "Canada", "Australia", "Singapore", "United Arab Emirates", "Germany", "France", "Netherlands"];
const ENDINGS = [".com", ".in", ".ai", ".shop", ".app", ".org"];
/** The 25 endings the menu lists: the six usual ones and 19 more that businesses choose often (all of them can be checked). The rest of the real endings show up when searching. */
const POPULAR_ENDINGS = [
  ...ENDINGS,
  ".net", ".dev", ".xyz", ".online", ".store", ".tech", ".site", ".info", ".biz", ".blog", ".design", ".studio", ".agency", ".digital", ".club", ".life", ".live", ".cloud", ".world",
];

/** At most this many endings can be ticked in the Extension menu. */
const MAX_ENDINGS = 3;

// Every ending the app can check, from /api/endings, fetched the first time an Extension menu opens and kept for the tab.
type EndingLists = { endings: string[]; secondLevel: string[] };
let allEndings: EndingLists | null = null;
let loadingEndings: Promise<EndingLists> | null = null;
function loadEndings(): Promise<EndingLists> {
  if (allEndings) return Promise.resolve(allEndings);
  loadingEndings ??= fetch("/api/endings")
    .then((r) => (r.ok ? (r.json() as Promise<EndingLists>) : Promise.reject(new Error("no list"))))
    .then((b) => (allEndings = { endings: b.endings, secondLevel: b.secondLevel ?? [] }))
    .finally(() => {
      loadingEndings = null;
    });
  return loadingEndings;
}
const LENGTH_MIN = 2; // FR-GEN-5: names are 2 to 24 characters
const LENGTH_MAX = 24;

export type FilterState = {
  /** Where the business operates (the country names). */
  regions: string[];
  businessTypes: string[];
  styles: string[];
  endings: string[];
  /** How the ticked endings are read: "any" (a name matches when it is free in at least one) or "all" (free in every one). Missing means "any". */
  endingMatch?: "any" | "all";
  /** Null means "any length". */
  length: [number, number] | null;
};

export const EMPTY_FILTERS: FilterState = { regions: [], businessTypes: [], styles: [], endings: [], length: null };

// Domain endings are not a category here: they have their own "Extension" dropdown in the filter row.
type Category = "Business region" | "Business type" | "Naming style" | "Name length";
const CATEGORIES: Category[] = ["Business region", "Business type", "Naming style", "Name length"];

function countOf(f: FilterState, c: Category): number {
  switch (c) {
    case "Business region":
      return f.regions.length;
    case "Business type":
      return f.businessTypes.length;
    case "Naming style":
      return f.styles.length;
    case "Name length":
      return f.length ? 1 : 0;
  }
}

const toggleIn = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

// --- small icons ---------------------------------------------------------------------------------
function SlidersIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path d="M2 4.5h7M12 4.5h2M2 11.5h2M7 11.5h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10.5" cy="4.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="5.5" cy="11.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2 8h12M8 2c1.8 1.7 2.7 3.7 2.7 6S9.8 12.3 8 14M8 2C6.2 3.7 5.3 5.7 5.3 8S6.2 12.3 8 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function CaretIcon({ className, up }: { className?: string; up?: boolean }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path
        d={up ? "M3 8.75l4-4 4 4" : "M3 5.25l4 4 4-4"}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path d="M5.25 3l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 9l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** A checkbox row in the second level. The real input is visually hidden; the box is drawn beside it. */
function OptionRow({
  label,
  hint,
  checked,
  onChange,
  radioName,
  disabled = false,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: () => void;
  /** Set: the row is a radio button of this group (one choice, round mark). Not set: a checkbox. */
  radioName?: string;
  /** Not tickable (the limit of ticked boxes is reached); a ticked box can still be unticked. */
  disabled?: boolean;
}) {
  return (
    <label className={"group flex items-center gap-2.5 rounded-lg px-2 py-[5px] " + (disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:bg-[#EAEDDA]")}>
      <input type={radioName ? "radio" : "checkbox"} name={radioName} checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={
          "flex h-4 w-4 shrink-0 items-center justify-center border-[1.25px] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color:var(--namegame-accent)] " +
          (radioName ? "rounded-full " : "rounded-[4px] ") +
          (checked ? "border-[var(--namegame-accent)] bg-[var(--namegame-accent)]" : "border-[#BBC190] bg-white")
        }
      >
        {checked && radioName && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        {checked && !radioName && (
          <svg viewBox="0 0 10 10" fill="none" className="h-2.5 w-2.5" aria-hidden="true">
            <path d="M1.5 5.2l2.3 2.3 4.7-5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className={"flex-1 text-[13px] leading-4 text-[#3F4636] " + (checked ? "font-medium" : "")}>{label}</span>
      {hint && <span className="text-xs leading-4 text-[#95987D]">{hint}</span>}
    </label>
  );
}

const linkClass =
  "text-sm font-medium leading-[17px] text-[var(--namegame-accent-dark)] underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]";

// ---------------------------------------------------------------------------------------------
// The two-level menu: broad categories on the left, the choices for the selected one on the right.
// From the Figma frame `Two-level filter menu` (page "Filter panel suggestions").
// ---------------------------------------------------------------------------------------------
function FilterMenu({
  draft,
  setDraft,
  onApply,
  applyDisabled = false,
  changed,
  active,
  setActive,
  regional,
  extraBusinessTypes = [],
}: {
  draft: FilterState;
  setDraft: (f: FilterState) => void;
  onApply: () => void;
  /** Whether the Regional style is offered and in which language (set once Gemini has read the country from the description). Missing: shown as before. */
  regional?: { available: boolean; language?: string };
  /** Business types Gemini wrote for this session that are not in the list below. */
  extraBusinessTypes?: string[];
  /** A batch is being made: Apply does nothing until it is here. */
  applyDisabled?: boolean;
  /** The category showing on the right (set from the menu's left column or by tapping a chip). */
  active: Category;
  setActive: (c: Category) => void;
  /** True once the draft differs from the applied filters; "Apply" shows only then. */
  changed: boolean;
}) {
  const [query, setQuery] = useState("");
  const [moreTypes, setMoreTypes] = useState(false);

  const types = Array.from(new Set([...extraBusinessTypes, ...(moreTypes ? [...BUSINESS_TYPES, ...MORE_BUSINESS_TYPES] : BUSINESS_TYPES)])).filter((t) =>
    t.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const [lo, hi] = draft.length ?? [LENGTH_MIN, LENGTH_MAX];

  const setLength = (a: number, b: number) =>
    setDraft({ ...draft, length: a <= LENGTH_MIN && b >= LENGTH_MAX ? null : [a, b] });

  const fa = (lo - LENGTH_MIN) / (LENGTH_MAX - LENGTH_MIN);
  const fb = (hi - LENGTH_MIN) / (LENGTH_MAX - LENGTH_MIN);

  return (
    <div
      role="dialog"
      aria-label="Filters"
      className="absolute left-0 top-[calc(100%+8px)] z-40 w-[406px] overflow-hidden rounded-2xl bg-white text-left shadow-[0_18px_30px_-8px_rgba(20,26,10,0.22)]"
    >
      <div className="flex h-[256px]">
        {/* Left: level 1 (the categories), with "Clear all" at the bottom */}
        <div className="relative z-10 flex w-[190px] shrink-0 flex-col bg-white shadow-[6px_0_14px_-6px_rgba(20,26,10,0.14)]">
        <ul aria-label="Filter categories" className="flex flex-1 flex-col gap-0.5 p-2">
          {CATEGORIES.map((c) => {
            const on = c === active;
            const n = countOf(draft, c);
            return (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setActive(c)}
                  aria-current={on}
                  className={
                    "flex h-9 w-full items-center gap-1.5 rounded-lg pl-2.5 pr-2 text-left text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
                    (on ? "bg-[#EDF0DC] font-medium text-[#141A0A]" : "text-[#3F4636] hover:bg-[#F4F6EC]")
                  }
                >
                  <span className="flex-1 whitespace-nowrap">{c}</span>
                  {n > 0 && (
                    <span
                      className={
                        "flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-xs font-medium " +
                        (on ? "bg-[var(--namegame-accent)] text-white" : "bg-[#E6E9D2] text-[#5E6620]")
                      }
                    >
                      {n}
                    </span>
                  )}
                  <ChevronRightIcon
                    className={"h-3.5 w-3.5 " + (on ? "text-[var(--namegame-accent-dark)]" : "text-[#B3B6A3]")}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="px-4 pb-3 pt-2">
          <button
            type="button"
            onClick={() => setDraft(EMPTY_FILTERS)}
            className="text-sm font-medium leading-[17px] text-[var(--namegame-accent-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
          >
            Clear all
          </button>
        </div>
        </div>

        {/* Right: level 2 (the choices), with "Apply" at the bottom */}
        <div className="flex min-w-0 flex-1 flex-col bg-[#F5F7EE]">
        {/* The search stays put at the top while the list below scrolls. */}
        {active === "Business type" && (
          <div className="px-3 pb-1 pt-3">
            <label className="flex items-center gap-2 rounded-[10px] border border-[#BBC190] bg-white px-3 py-2 text-[#95987D] focus-within:border-[var(--namegame-accent)]">
              <SearchIcon className="h-3.5 w-3.5 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search business types"
                aria-label="Search business types"
                className="w-full bg-transparent text-sm italic text-[#3F4636] outline-none placeholder:text-[#B3B6A3]"
              />
            </label>
          </div>
        )}
        <div
          aria-label={active}
          className={
            "namegame-scroll flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-3 " +
            (active === "Business type" ? "pt-1" : "pt-3")
          }
        >
          {active === "Business region" &&
            REGIONS.map((r) => (
              <OptionRow
                key={r}
                label={r}
                checked={draft.regions.includes(r)}
                onChange={() => setDraft({ ...draft, regions: toggleIn(draft.regions, r) })}
              />
            ))}

          {active === "Business type" && (
            <>
              {types.map((t) => (
                <OptionRow
                  key={t}
                  label={t}
                  checked={draft.businessTypes.includes(t)}
                  onChange={() => setDraft({ ...draft, businessTypes: toggleIn(draft.businessTypes, t) })}
                />
              ))}
              {types.length === 0 && <p className="px-2 py-2 text-sm text-[#95987D]">No business types match.</p>}
              {!moreTypes && query === "" && (
                <div className="px-2 pt-1.5">
                  <button type="button" onClick={() => setMoreTypes(true)} className={linkClass}>
                    Show more
                  </button>
                </div>
              )}
            </>
          )}

          {active === "Naming style" &&
            STYLES.filter((s) => s !== "Regional" || regional?.available !== false).map((s) => (
              <OptionRow
                key={s}
                label={s}
                hint={s === "Regional" ? (regional?.language ?? "India only") : undefined}
                checked={draft.styles.includes(s)}
                onChange={() => setDraft({ ...draft, styles: toggleIn(draft.styles, s) })}
              />
            ))}

          {active === "Name length" && (
            <div className="flex flex-col gap-[18px] pt-2">
              <p className="text-base font-medium leading-6 text-[#141A0A]">
                {draft.length ? `${lo}–${hi} letters` : "Any length"}
              </p>
              <div className="relative h-5 w-full">
                <div className="absolute left-0 right-0 top-2 h-1 rounded-full bg-[#D9DEC8]" />
                <div
                  className="absolute top-2 h-1 rounded-full bg-[var(--namegame-accent)]"
                  style={{
                    left: `calc(10px + ${fa} * (100% - 20px))`,
                    right: `calc(10px + ${1 - fb} * (100% - 20px))`,
                  }}
                />
                <input
                  type="range"
                  className="namegame-range"
                  min={LENGTH_MIN}
                  max={LENGTH_MAX}
                  value={lo}
                  aria-label="Shortest name length"
                  onChange={(e) => setLength(Math.min(Number(e.target.value), hi), hi)}
                />
                <input
                  type="range"
                  className="namegame-range"
                  min={LENGTH_MIN}
                  max={LENGTH_MAX}
                  value={hi}
                  aria-label="Longest name length"
                  onChange={(e) => setLength(lo, Math.max(Number(e.target.value), lo))}
                />
              </div>
              <div className="-mt-3 flex justify-between text-xs text-[#95987D]">
                <span>{LENGTH_MIN}</span>
                <span>{LENGTH_MAX}</span>
              </div>
              <p className="text-xs leading-4 text-[#95987D]">Allowed: {LENGTH_MIN} to {LENGTH_MAX}</p>
            </div>
          )}
        </div>
        <div className="flex justify-end px-3 pb-3 pt-2">
          {/* Invisible (but still in the layout, so nothing shifts) until something has been changed. */}
          <div
            className={
              "transition-[opacity,visibility] duration-200 motion-reduce:transition-none " +
              (changed ? "visible opacity-100" : "invisible opacity-0")
            }
          >
            <CtaButton variant="secondary" size="small" onClick={onApply} disabled={applyDisabled} tabIndex={changed ? 0 : -1}>
              Apply
            </CtaButton>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The "Extension" dropdown: the domain endings to check (FR-DOM-2), with a field to add another one.
// The endings are checkboxes. Ticking one changes nothing yet: it is only a draft. Check, which shows only while the ticked endings differ from the applied ones (or an ending is typed),
// applies them and has every loaded name checked for them. The applied endings show as chips after the button.
// ---------------------------------------------------------------------------------------------
function ExtensionMenu({
  value,
  onApply,
  extraEndings,
  setExtraEndings,
}: {
  value: FilterState;
  /** Applies these endings and how to read them (any or all), and has the domains of the loaded names checked for them. */
  onApply: (endings: string[], match: "any" | "all") => void;
  /** Endings added with "Check another ending". Kept by the filter row, so they stay listed after the menu closes. */
  extraEndings: string[];
  setExtraEndings: (f: (l: string[]) => string[]) => void;
}) {
  const [endingInput, setEndingInput] = useState("");
  const [endingError, setEndingError] = useState<string | null>(null);
  // The ticked endings and the Any / All choice before Check: a draft, not yet applied.
  const [sel, setSel] = useState<string[]>(value.endings);
  const [match, setMatch] = useState<"any" | "all">(value.endingMatch ?? "any");
  const full = sel.length >= MAX_ENDINGS;
  // The menu lists the 25 popular endings. The list of every real ending (fetched once) is only searched: what matches the search shows under "popular" (the
  // popular ones) and "other" (the rest, alphabetical, none repeated). Ticked endings that are not popular show under "selected" so they can be unticked.
  const [every, setEvery] = useState<EndingLists | null>(allEndings);
  useEffect(() => {
    if (every) return;
    let alive = true;
    loadEndings()
      .then((l) => alive && setEvery(l))
      .catch(() => undefined); // without the list the menu still offers the popular ones and typing
    return () => {
      alive = false;
    };
  }, [every]);
  const endings = Array.from(new Set([...ENDINGS, ...(every?.endings ?? []), ...extraEndings, ...value.endings]));
  const others = Array.from(new Set([...(every?.endings ?? []), ...extraEndings, ...value.endings])).filter((e) => !POPULAR_ENDINGS.includes(e)).sort((a, b) => a.localeCompare(b));
  // What is typed in the search box is only an ending the visitor can add when it is a real one: in the list of endings, or a real second-level ending (.co.uk).
  const realEndings = useMemo(() => new Set([...ENDINGS, ...(every?.endings ?? []), ...(every?.secondLevel ?? [])]), [every]);
  const typedRaw = endingInput.trim().toLowerCase();
  const typedEnding = typedRaw && !typedRaw.startsWith(".") ? "." + typedRaw : typedRaw;
  const typedIsReal = typedEnding !== "" && realEndings.has(typedEnding) && !sel.includes(typedEnding); // an ending that is already ticked adds nothing
  const typed = endingInput.trim().toLowerCase().replace(/^\./, "");
  const matches = (list: readonly string[]) => (typed ? list.filter((e) => e.includes(typed)) : [...list]);
  const popularShown = matches(POPULAR_ENDINGS);
  // With nothing typed only the popular ones (and the ticked others) are listed; the full list appears when searching.
  const othersShown = typed ? matches(others) : [];
  const selectedOthers = typed ? [] : sel.filter((e) => !POPULAR_ENDINGS.includes(e));
  // Check shows only when something was changed: a box ticked or unticked, Any / All flipped, or a real ending typed. Text that is not an ending only narrows
  // the list: it cannot be added, so it does not bring Check up.
  const changed =
    !(sel.length === value.endings.length && sel.every((e) => value.endings.includes(e))) ||
    match !== (value.endingMatch ?? "any") ||
    typedIsReal;

  const check = () => {
    if (!typedIsReal) {
      onApply(sel, match); // the search text is not an ending (it only narrowed the list): apply what is ticked
      return;
    }
    const v = typedEnding; // "co.in" works as well as ".co.in"
    // Shape check only. The real check against the IANA list (FR-DOM-9) is not built yet.
    if (!/^\.[a-z]{2,24}(\.[a-z]{2,24})?$/.test(v)) {
      setEndingError("Type an ending like .io or .co.in.");
      return;
    }
    if (!sel.includes(v) && full) {
      setEndingError("Up to 3 endings.");
      return;
    }
    if (!endings.includes(v)) setExtraEndings((l) => [...l, v]);
    const next = sel.includes(v) ? sel : [...sel, v]; // the typed ending joins the ticked ones, and all are applied
    setSel(next);
    onApply(next, match);
    setEndingInput("");
    setEndingError(null);
  };

  return (
    <div
      role="dialog"
      aria-label="Domain extension"
      className="absolute left-0 top-[calc(100%+8px)] z-40 w-[184px] overflow-hidden rounded-2xl bg-[#F5F7EE] text-left shadow-[0_18px_30px_-8px_rgba(20,26,10,0.22)]"
    >
      {/* The search stays put at the top while the list below scrolls (the same box as the business type search) and narrows the list as you type. Check, at the bottom right, tries what you typed as an ending. */}
      <div className="px-3 pb-1 pt-3">
        <div className="flex items-center gap-2 rounded-[10px] border border-[#BBC190] bg-white py-2 pl-3 pr-2.5 text-[#95987D] focus-within:border-[var(--namegame-accent)]">
          <SearchIcon className="h-3.5 w-3.5 shrink-0" />
          <input
            value={endingInput}
            onChange={(e) => {
              setEndingInput(e.target.value);
              setEndingError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && changed && (e.preventDefault(), check())}
            placeholder="Search endings"
            aria-label="Search endings, or type another one to check"
            aria-invalid={endingError !== null}
            className="min-w-0 flex-1 bg-transparent text-sm italic text-[#3F4636] outline-none placeholder:text-[#B3B6A3]"
          />
        </div>
      </div>
      {/* Any / All: whether a name counts as a match when it is free in at least one of the ticked endings or in every one of them. Part of the draft, like the boxes. */}
      <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-1">
        <span className="font-[family-name:var(--font-inter)] text-sm font-light italic leading-[17px] text-[#95987D]">free in</span>
        <button
          type="button"
          onClick={() => setMatch(match === "any" ? "all" : "any")}
          aria-label={`A name matches when it is free in ${match === "any" ? "any" : "all"} of the ticked endings. Tap to change to ${match === "any" ? "all" : "any"}.`}
          className="inline-flex items-center gap-1 rounded px-1 text-sm font-medium leading-[17px] text-[var(--namegame-accent-dark)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
        >
          {/* A small vertical toggle: a dot in a round-cornered upright box. The dot is at the top for Any and slides to the bottom for All. */}
          <svg viewBox="0 0 12 20" fill="none" className="h-4 w-2.5 shrink-0" aria-hidden="true">
            <rect x="0.75" y="0.75" width="10.5" height="18.5" rx="5.25" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="6" cy="6.25" r="2.6" fill="currentColor" className="transition-transform duration-150" style={{ transform: match === "all" ? "translateY(7.5px)" : "none" }} />
          </svg>
          {/* The word takes the room of the wider of Any and All (both are laid in the same cell, the unused one hidden), so the toggle mark beside it does not move when the word changes. */}
          <span className="grid text-left">
            <span aria-hidden="true" className="invisible col-start-1 row-start-1">Any</span>
            <span aria-hidden="true" className="invisible col-start-1 row-start-1">All</span>
            <span className="col-start-1 row-start-1">{match === "any" ? "Any" : "All"}</span>
          </span>
        </button>
      </div>
      {/* A divider under the Any / All row, between it and the list. */}
      <hr className="mx-4 mb-1 mt-1.5 border-0 border-t border-[#DDE1C6]" />
      <div className={"namegame-scroll flex max-h-[190px] flex-col gap-0.5 overflow-y-auto px-3 pt-1 " + (full || changed || endingError ? "pb-1" : "pb-3")}>
        {/* "selected": ticked endings that are not popular, so they can be unticked; "popular": the 25 usual ones (or the ones matching the search); "other": the rest of the real endings that match the search. */}
        {selectedOthers.length > 0 && <p className="px-2 pt-1 text-xs leading-4 text-[#95987D]">selected</p>}
        {selectedOthers.map((e) => (
          <OptionRow key={"s-" + e} label={e} checked={sel.includes(e)} disabled={full && !sel.includes(e)} onChange={() => setSel(toggleIn(sel, e))} />
        ))}
        {popularShown.length > 0 && <p className={"px-2 text-xs leading-4 text-[#95987D] " + (selectedOthers.length > 0 ? "pt-2" : "pt-1")}>popular</p>}
        {popularShown.map((e) => (
          <OptionRow key={"p-" + e} label={e} checked={sel.includes(e)} disabled={full && !sel.includes(e)} onChange={() => setSel(toggleIn(sel, e))} />
        ))}
        {othersShown.length > 0 && <p className="px-2 pt-2 text-xs leading-4 text-[#95987D]">other</p>}
        {othersShown.map((e) => (
          <OptionRow key={"o-" + e} label={e} checked={sel.includes(e)} disabled={full && !sel.includes(e)} onChange={() => setSel(toggleIn(sel, e))} />
        ))}
        {popularShown.length === 0 && othersShown.length === 0 && selectedOthers.length === 0 && (
          <p className="px-2 py-2 text-sm text-[#95987D]">{typedIsReal ? "Tap Check to add it." : "No endings match."}</p>
        )}
      </div>
      {full && endingError === null && <p className={"px-5 text-xs leading-4 text-[#95987D] " + (changed ? "pb-1" : "pb-3")}>Up to 3 endings.</p>}
      {/* Check sits at the bottom right of the menu and only shows once something was changed. It applies the picked ending, or tries what was typed above. */}
      {(changed || endingError) && (
      <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-1">
        {endingError ? (
          <p role="alert" className="text-xs leading-4 text-[#95987D]">
            {endingError}
          </p>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={check}
          className="shrink-0 text-sm font-medium leading-[17px] text-[var(--namegame-accent-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
        >
          Check
        </button>
      </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The filter row: the Filters button, the applied filters as chips, and "Clear all".
// From the Figma frame `V2 · Filters button + applied chips` (node 108:1507).
// ---------------------------------------------------------------------------------------------
type FiltersBarProps = {
  value: FilterState;
  onChange: (next: FilterState) => void;
  /** Called by the Extension menu's Check button with the chosen endings. Without it the endings are set through onChange like any filter. */
  onApplyEndings?: (endings: string[], match: "any" | "all") => void;
  /** The Regional style is offered only for six countries, each in its own language (lib/countries.ts); set once Gemini has read the country. */
  regional?: { available: boolean; language?: string };
  /** Business types Gemini wrote for this session, listed in the dialog beside the fixed ones. */
  extraBusinessTypes?: string[];
  /** A fixed chip from the description, shown after the filters and not editable here (for example the country). */
  fixedChips?: { label: string; value: string }[];
  /** Extra chips after the filters, such as notes. */
  trailing?: ReactNode;
  /** Where the row sits in its space. Left by default; centred in the page header on the suggestions page. */
  align?: "start" | "center";
  /** Show only the Extension dropdown and its ending chips (used on the Compare screen). */
  only?: "extension";
  /** A batch is being made: the Apply button of the Filters dialog is disabled. */
  busy?: boolean;
  className?: string;
};

export function FiltersBar({ value, onChange, onApplyEndings, regional, extraBusinessTypes, fixedChips = [], trailing, align = "start", only, busy = false, className = "" }: FiltersBarProps) {
  const [open, setOpen] = useState(false);
  const [extOpen, setExtOpen] = useState(false);
  const [extraEndings, setExtraEndings] = useState<string[]>([]);
  const [draft, setDraft] = useState<FilterState>(value);
  const [category, setCategory] = useState<Category>("Naming style");
  const wrapRef = useRef<HTMLDivElement>(null);
  const extRef = useRef<HTMLDivElement>(null);
  const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  const changed =
    !sameSet(draft.regions, value.regions) ||
    !sameSet(draft.businessTypes, value.businessTypes) ||
    !sameSet(draft.styles, value.styles) ||
    !sameSet(draft.endings, value.endings) ||
    draft.length?.[0] !== value.length?.[0] ||
    draft.length?.[1] !== value.length?.[1];

  const openMenu = () => {
    setDraft(value);
    setExtOpen(false);
    setOpen(true);
  };
  // The Extension dropdown opens on its own, and only one of the two menus is open at a time.
  const toggleExt = () => {
    if (extOpen) {
      setExtOpen(false);
      return;
    }
    setOpen(false);
    setExtOpen(true);
  };
  // Tapping a chip opens the menu on that chip's category; tapping it again while it is showing closes the menu.
  const tapChip = (c: Category) => {
    if (open && category === c) {
      setOpen(false);
      return;
    }
    if (!open) setDraft(value);
    setCategory(c);
    setExtOpen(false);
    setOpen(true);
  };
  const apply = () => {
    onChange(draft);
    setOpen(false);
    setExtOpen(false);
  };

  // Close without applying on Escape or a click outside. While a menu is open, presses and clicks outside it (and
  // outside the filter chips, which switch or toggle the menus) are caught before they reach the page: the click only
  // closes the menu and nothing underneath reacts to it. Nothing covers the page, so hover effects keep working.
  useEffect(() => {
    if (!open && !extOpen) return;
    const closeAll = () => {
      setOpen(false);
      setExtOpen(false);
    };
    const outside = (e: Event) => {
      const target = e.target as Element;
      if (target.closest("[data-filter-chip]")) return false;
      return !(wrapRef.current?.contains(target) || extRef.current?.contains(target));
    };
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
      closeAll();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAll();
    const quiet = ["pointerdown", "pointerup", "mouseup", "touchstart", "touchend"] as const;
    for (const t of quiet) window.addEventListener(t, swallow, true);
    window.addEventListener("mousedown", swallowMouseDown, true);
    window.addEventListener("click", fold, true);
    window.addEventListener("keydown", onKey);
    return () => {
      for (const t of quiet) window.removeEventListener(t, swallow, true);
      window.removeEventListener("mousedown", swallowMouseDown, true);
      window.removeEventListener("click", fold, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, extOpen]);

  const chips: { key: string; label: string; value: string }[] = [
    // Regions lead the filter chips, right after the Filters button.
    ...value.regions.map((v) => ({ key: "r-" + v, label: "Business region", value: v })),
    ...value.businessTypes.map((v) => ({ key: "b-" + v, label: "Business type", value: v })),
    ...value.styles.map((v) => ({ key: "s-" + v, label: "Naming style", value: v })),
    ...(value.length ? [{ key: "l", label: "Name length", value: `${value.length[0]}–${value.length[1]} letters` }] : []),
  ];

  return (
    <div
      className={
        "flex w-full flex-wrap items-center gap-2.5 " + (align === "center" ? "justify-center " : "justify-start ") + className
      }
    >
      {only !== "extension" && (
      <div ref={wrapRef} className="relative">
        <button
          type="button"
          onClick={() => (open ? setOpen(false) : openMenu())}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={
            "inline-flex h-7 items-center gap-1.5 rounded-[10px] border py-1 pl-2.5 pr-2 text-xs font-medium leading-4 text-[#3F4636] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
            (open
              ? "border-[1.5px] border-[var(--namegame-accent)] bg-[#E6E9D2]"
              : "border-[#BBC190] bg-[#EFF0E5] hover:bg-[#E6E9D2]")
          }
        >
          <SlidersIcon className="h-3.5 w-3.5" />
          Filters
          <CaretIcon up={open} className="h-3 w-3 text-[var(--namegame-accent-dark)]" />
        </button>
        {open && <FilterMenu draft={draft} setDraft={setDraft} onApply={apply} applyDisabled={busy} changed={changed} active={category} setActive={setCategory} regional={regional} extraBusinessTypes={extraBusinessTypes} />}
      </div>
      )}

      <ul aria-label="Applied filters" className="contents">
        {only !== "extension" && chips.map((c) => {
          const cat = CATEGORIES.find((k) => k === c.label);
          const base = "inline-flex h-7 items-center rounded-[10px] border border-[#BBC190] bg-white px-2.5 text-xs leading-4 text-[#95987D]";
          return cat ? (
            <li key={c.key} className="contents">
              <button
                type="button"
                data-filter-chip
                onClick={() => tapChip(cat)}
                aria-label={`${c.label}: ${c.value}. Edit this filter`}
                aria-expanded={open && category === cat}
                aria-haspopup="dialog"
                className={
                  base +
                  " transition-colors hover:bg-[#F4F6EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
                }
              >
                {c.value}
              </button>
            </li>
          ) : null;
        })}
        {/* Fixed chips passed in by the page (none now) have no menu, so they stay plain text. */}
        {only !== "extension" && fixedChips.map((c) => (
          <li
            key={"f-" + c.label}
            aria-label={`${c.label}: ${c.value}`}
            className="inline-flex h-7 items-center rounded-[10px] border border-[#BBC190] bg-white px-2.5 text-xs leading-4 text-[#95987D]"
          >
            {c.value}
          </li>
        ))}
        {/* The Extension dropdown, styled like the Filters button. Its label is the chosen ending ("Extension" while none is chosen); there is no separate ending chip. */}
        <li className="flex max-w-full flex-wrap items-center gap-2.5" style={{ justifyContent: align === "center" ? "center" : "flex-start" }}>
        <div ref={extRef} className="relative">
          <button
            type="button"
            data-filter-chip
            onClick={toggleExt}
            aria-expanded={extOpen}
            aria-haspopup="dialog"
            className={
              "inline-flex h-7 items-center gap-1.5 rounded-[10px] border py-1 pl-2.5 pr-2 text-xs font-medium leading-4 text-[#3F4636] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] " +
              (extOpen ? "border-[1.5px] border-[var(--namegame-accent)] bg-[#E6E9D2]" : "border-[#BBC190] bg-[#EFF0E5] hover:bg-[#E6E9D2]")
            }
          >
            <GlobeIcon className="h-3.5 w-3.5" />
            Extension
            <CaretIcon up={extOpen} className="h-3 w-3 text-[var(--namegame-accent-dark)]" />
          </button>
          {extOpen && <ExtensionMenu value={value} onApply={onApplyEndings ?? ((endings, match) => onChange({ ...value, endings, endingMatch: match }))} extraEndings={extraEndings} setExtraEndings={setExtraEndings} />}
        </div>
        {/* The applied endings, as plain chips after the menu button (no cross). Tapping one opens the menu. */}
        {value.endings.map((v) => (
          <button
            key={"e-" + v}
            type="button"
            data-filter-chip
            onClick={toggleExt}
            aria-label={`Domain ending: ${v}. Edit this filter`}
            aria-expanded={extOpen}
            aria-haspopup="dialog"
            className="inline-flex h-7 items-center rounded-[10px] border border-[#BBC190] bg-white px-2.5 text-xs leading-4 text-[#95987D] transition-colors hover:bg-[#F4F6EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
          >
            {v}
          </button>
        ))}
        </li>
        {only !== "extension" && trailing}
      </ul>
    </div>
  );
}
