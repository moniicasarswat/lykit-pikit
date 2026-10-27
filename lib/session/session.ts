import { EMPTY_FILTERS, type FilterState } from "@/components/FiltersBar";
import type { QuestionCategory } from "@/lib/questions";
import { nameId, SHORTLIST_MAX, type NameRecord } from "@/lib/types";

/**
 * The session: everything the flow needs, kept in the browser tab (PRD section 10.5, FR-SESS-4). Nothing is stored on a
 * server. The screens keep only what is on screen right now (open menus, typed text, animations).
 */

/** A question gate waiting to be answered: it runs after batch 3, 6, 9 and 12 (FR-Q-1), one question per gate. */
export type Gate = {
  slot: 1 | 2 | 3 | 4;
  questionId: number;
  /** Which question of this gate is on screen: 1 or 2. At most two questions are asked at a time (the second has a single Continue button). Missing means 1. */
  asked?: 1 | 2;
};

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
  /** The category of the question the gate asked last: the next one comes from the category after it (A, B, C, A...). Null before the first. */
  lastCategory?: QuestionCategory | null;
  /** Batches shown since the last starting point: it counts toward the next question gate, which comes after 3. A batch made by a filter or a suggestion is a starting point (it resets this to 0 and does not count). Missing: batches % 3. */
  sinceAnchor?: number;
  /** How many ranked question gates have been asked (three at most). Missing: batches / 3. */
  gatesAsked?: number;
  /** The endings whose domains were last checked with the Extension menu's Check button, for every name in the session. Missing: the three default endings. */
  checkEndings?: string[];
  /** The ISO country Gemini read from the description (one of the ten of the Business region filter), or "" when none. */
  country?: string;
  /** Business type labels Gemini wrote that are not in the filter's own list; the dialog lists them for this session. */
  businessTypeExtras?: string[];
  /** How the checked endings are read, set with them by the Check button: "any" or "all" (missing: "any"). */
  endingMatch?: "any" | "all";
  pendingGate: Gate | null;
};

export const SESSION_VERSION = 3; // 3: names carry a colour (one of seven, picked by the code); 2 added domain words and scores
export const STORAGE_KEY = "namegame-session";

// MADE-UP inferred filters for a session started from a description: the real ones come from the analysis of the
// description (FR-ANA), which is not built. They are the filters the suggestions screen was designed with.
export const SAMPLE_INFERRED_FILTERS: FilterState = {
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
    // With the real providers the chips are filled from Gemini's reading of the description after batch 1; until then there are none.
    filters: flow === "generate" && process.env.NEXT_PUBLIC_PROVIDERS !== "live" ? SAMPLE_INFERRED_FILTERS : EMPTY_FILTERS,
    notes: [],
    answers: {},
    lastCategory: null,
    sinceAnchor: 0,
    gatesAsked: 0,
    pendingGate: null,
  };
}

/** Why a batch was made: Load more (or the first batch), the batch after a question gate, or a filter applied or a suggestion added. */
export type BatchSource = "more" | "gate" | "change";

export const GATE_EVERY = 3; // a question gate comes after this many batches since the last starting point
export const RANKED_GATES = 3; // the ranked question slots of a session (FR-Q-1); the descriptive slot 4 is not built

export const sinceAnchorOf = (s: Pick<Session, "batches" | "sinceAnchor">) => s.sinceAnchor ?? s.batches.length % GATE_EVERY;
export const gatesAskedOf = (s: Pick<Session, "batches" | "gatesAsked">) => s.gatesAsked ?? Math.floor(s.batches.length / GATE_EVERY);

/** True when the visitor's next Load more should open a question gate: 3 batches since the last starting point and a ranked slot left. Whether a question is left to ask is decided by pickNextQuestion. */
export const gateDue = (s: Pick<Session, "batches" | "sinceAnchor" | "gatesAsked">) => sinceAnchorOf(s) >= GATE_EVERY && gatesAskedOf(s) < RANKED_GATES;

/** The records of a list of ids, skipping any the session does not know. */
export const recordsOf = (session: Session, ids: string[]): NameRecord[] =>
  ids.map((id) => session.names[id]).filter((r): r is NameRecord => Boolean(r));

export const shortlistRecords = (session: Session) => recordsOf(session, session.shortlist);

export const isFull = (session: Session) => session.shortlist.length >= SHORTLIST_MAX;

export { nameId };
