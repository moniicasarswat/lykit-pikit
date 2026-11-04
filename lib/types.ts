import type { NameStyle } from "@/components/NameCard";
import type { ColourId } from "@/lib/looks";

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
  /** The colour of the name's card (FR-GEN-15, Appendix F): one of seven, picked by the code, never by Gemini. Missing: the colour its letters give. */
  colour?: ColourId;
  /** The word the domain is built from when it is not the name itself ("letshyphen" for "Hyphen"): a prefix or suffix version that is free in the asked endings. Missing: the name. */
  domainWord?: string;
  /** The bands Gemini gave the name (from its own generation call, or from /api/score for a typed-in name). Missing: not scored yet. */
  scores?: NameScores;
};

/** How common the name's words are: Gemini's own judgement (the licensed word list of PRD decision O6 is not set up). */
export type Commonality = "Low" | "Medium" | "High";
export type NameScores = Pick<Scores, "easyToSay" | "fit" | "memorable"> & { wordCommonality?: Commonality };

/**
 * What Gemini read from the description on batch 1 (PRD FR-ANA-1) and the visitor's session applies as chips: the filters (country as a region,
 * business type, preferred styles, length) and the Extension endings with how to read them. `country` is an ISO code; `scope` says if the Regional style
 * may apply.
 */
export type Analysis = {
  country: string;
  scope: "local" | "national" | "global" | "unknown";
  businessType: string;
  styles: string[];
  length: [number, number] | null;
  endings: string[];
  endingMatch: "any" | "all";
  /** Read from a suggestion the visitor just added, not from the description: only the fields it states are set, the rest are empty. */
  fromSuggestion?: boolean;
};

/** A batch as the screens receive it: the names, the analysis (batch 1 only) and a note when the domain rule had to be relaxed. */
export type Batch = { names: NameRecord[]; analysis?: Analysis; note?: "few-matches" };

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
