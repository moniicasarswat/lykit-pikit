import type { NameStyle } from "@/components/NameCard";

/**
 * The shapes shared by every screen, so one name is described once. PRD section 10.5 (client session state) and
 * docs/01-user-flow.md sections 6 to 9. Nothing here is mock: the mock data that fills these shapes lives in lib/mock.
 */

export const SHORTLIST_MAX = 10; // FR-SHORT-1: one shared shortlist of up to 10 names
export const SESSION_BATCHES = 15; // FR-SESS-1: a session is capped at 15 batches
export const BATCH_SIZE = 3; // three cards at a time

/** "Generated" for a name the app suggested, "Yours" for one the user typed in (user flow, section 8). */
export type NameOrigin = "Generated" | "Yours";

/** The naming style tag on a card (FR-CARD-1). A name the user typed in has no style: it reads "Your name". */
export type StyleLabel = NameStyle | "Your name";

export type NameRecord = {
  /** A stable key: the lower-case name, so the same name is the same record on every screen. */
  id: string;
  name: string;
  style: StyleLabel;
  origin: NameOrigin;
  /** Exactly three short reasons (FR-GEN-3); a typed-in name has none. */
  reasons?: [string, string, string];
};

export type DomainStatus = "available" | "taken";

/** One domain result: the full domain, its ending (".in") and whether it is free. Display only, no prices (FR-CMP-4). */
export type DomainResult = { domain: string; ending: string; status: DomainStatus };

/** How strong a pointer is, 1 (weakest band) to 3 (strongest). The PRD shows bands, not numbers (FR-CMP-3). */
export type Level = 1 | 2 | 3;

/** The quality pointers on a Compare card (PRD section 7): three meters, a length text and the word commonality. */
export type Scores = {
  easyToSay: Level;
  fit: Level;
  memorable: Level;
  length: string;
  wordCommonality: string;
};

/** The endings checked by default on every name (the starting set on the Compare screen). */
export const DEFAULT_ENDINGS = [".com", ".in", ".shop"] as const;

export const nameId = (name: string) => name.trim().toLowerCase();
