import { EMPTY_FILTERS, type FilterState } from "@/components/FiltersBar";
import { nameId, SHORTLIST_MAX, type NameRecord } from "@/lib/types";

/**
 * The session: everything the flow needs, kept in the browser tab (PRD section 10.5, FR-SESS-4). Nothing is stored on a
 * server. The screens keep only what is on screen right now (open menus, typed text, animations).
 */

/** A question gate waiting to be answered: it runs after batch 3, 6, 9 and 12 (FR-Q-1), one question per gate. */
export type Gate = { slot: 1 | 2 | 3 | 4; questionId: number };

export type Session = {
  /** Random, for grouping events later. */
  id: string;
  /** "generate": started from a description. "own": started with names the user already has. */
  flow: "generate" | "own";
  description: string | null;
  /** Every name the session knows, generated or typed in, by id. */
  names: Record<string, NameRecord>;
  /** The ids shown in each batch, in order (batch 1 first). */
  batches: string[][];
  /** The batch on screen, 1-based; 0 when no batch has been shown. */
  view: number;
  /** The shared shortlist: ids, at most SHORTLIST_MAX (FR-SHORT-1). */
  shortlist: string[];
  filters: FilterState;
  notes: string[];
  /** Question answers by question number. Stored only; they do not change the (made-up) names. */
  answers: Record<number, unknown>;
  pendingGate: Gate | null;
};

export const SESSION_VERSION = 1;
export const STORAGE_KEY = "lykit-session";

// MADE-UP inferred filters for a session started from a description: the real ones come from the analysis of the
// description (FR-ANA), which is not built. They are the filters the suggestions screen was designed with.
const SAMPLE_INFERRED_FILTERS: FilterState = {
  regions: ["India"],
  businessTypes: ["Bakery"],
  styles: ["Evocative", "Compound"],
  endings: [".in"],
  length: null,
};

const randomId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

export function newSession(flow: Session["flow"], description: string | null): Session {
  return {
    id: randomId(),
    flow,
    description,
    names: {},
    batches: [],
    view: 0,
    shortlist: [],
    filters: flow === "generate" ? SAMPLE_INFERRED_FILTERS : EMPTY_FILTERS,
    notes: [],
    answers: {},
    pendingGate: null,
  };
}

/** The records of a list of ids, skipping any the session does not know. */
export const recordsOf = (session: Session, ids: string[]): NameRecord[] =>
  ids.map((id) => session.names[id]).filter((r): r is NameRecord => Boolean(r));

export const shortlistRecords = (session: Session) => recordsOf(session, session.shortlist);

export const isFull = (session: Session) => session.shortlist.length >= SHORTLIST_MAX;

export { nameId };
