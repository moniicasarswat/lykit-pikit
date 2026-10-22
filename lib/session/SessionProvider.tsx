"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { FilterState } from "@/components/FiltersBar";
import type { QuestionCategory } from "@/lib/questions";
import { gatesAskedOf, newSession, SESSION_VERSION, sinceAnchorOf, STORAGE_KEY, type BatchSource, type Gate, type Session } from "@/lib/session/session";
import { nameId, SHORTLIST_MAX, type NameRecord } from "@/lib/types";

type AddResult = "added" | "duplicate" | "full" | "empty";

type SessionApi = {
  /** False until the session has been read from the tab; screens wait for it so nothing flashes or redirects early. */
  ready: boolean;
  /** The session, or null when there is none (a new tab, or nothing started yet). */
  session: Session | null;
  start: (flow: Session["flow"], description: string | null) => void;
  clear: () => void;
  /** Adds a batch of generated names and shows it. */
  /** Adds a batch. `source` says why (default: Load more or the first batch); it moves the count toward the next question gate. */
  addBatch: (batch: NameRecord[], source?: BatchSource) => void;
  setView: (view: number) => void;
  /** Picks or unpicks a name on the shortlist. "full" when it already has 10 (FR-SHORT-3). */
  toggleShortlist: (record: NameRecord) => "added" | "removed" | "full";
  /** Adds a name the user typed in, as "Yours". */
  addOwn: (name: string) => AddResult;
  removeFromShortlist: (id: string) => void;
  setFilters: (filters: FilterState) => void;
  setNotes: (notes: string[]) => void;
  /** Stores an answer. With `category`, it also records the category the gate asked last (the rotation A, B, C). */
  setAnswer: (questionId: number, answer: unknown, category?: QuestionCategory) => void;
  setPendingGate: (gate: Gate | null) => void;
};

const Ctx = createContext<SessionApi | null>(null);

function readStored(): Session | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version?: number; session?: Session };
    return parsed.version === SESSION_VERSION && parsed.session ? parsed.session : null;
  } catch {
    return null; // storage blocked or the text is not ours: start with no session
  }
}

function writeStored(session: Session | null) {
  try {
    if (session) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SESSION_VERSION, session }));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: the session lives in memory only */
  }
}

/**
 * Keeps the session. By default it reads and writes the tab's storage. A review page can start it with `initialSession`
 * and `persist={false}`: the session is then held in memory only and storage is never touched.
 */
export function SessionProvider({ children, initialSession, persist = true }: { children: ReactNode; initialSession?: Session; persist?: boolean }) {
  const [session, setSession] = useState<Session | null>(initialSession ?? null);
  const [ready, setReady] = useState(Boolean(initialSession));
  // The latest session, updated at once, so two actions in a row (and answers that depend on the current list) see each other.
  const ref = useRef<Session | null>(initialSession ?? null);

  useEffect(() => {
    if (!persist) {
      setReady(true);
      return;
    }
    const stored = readStored();
    ref.current = stored;
    setSession(stored);
    setReady(true);
  }, []);

  const commit = useCallback((next: Session | null) => {
    ref.current = next;
    setSession(next);
    if (persist) writeStored(next);
  }, [persist]);

  const update = useCallback(
    (fn: (s: Session) => Session) => {
      if (ref.current) commit(fn(ref.current));
    },
    [commit],
  );

  const api = useMemo<SessionApi>(
    () => ({
      ready,
      session,
      start: (flow, description) => commit(newSession(flow, description)),
      clear: () => commit(null),
      addBatch: (batch, source = "more") =>
        update((s) => ({
          ...s,
          names: { ...s.names, ...Object.fromEntries(batch.map((r) => [r.id, r])) },
          batches: [...s.batches, batch.map((r) => r.id)],
          view: s.batches.length + 1,
          // The count toward the next gate: Load more adds one; the batch after a gate is the first of the next three and uses up a slot;
          // a batch made by a filter or a suggestion is a new starting point and does not count.
          sinceAnchor: source === "change" ? 0 : source === "gate" ? 1 : sinceAnchorOf(s) + 1,
          gatesAsked: source === "gate" ? gatesAskedOf(s) + 1 : gatesAskedOf(s),
        })),
      setView: (view) => update((s) => ({ ...s, view })),
      toggleShortlist: (record) => {
        const s = ref.current;
        if (!s) return "full";
        if (s.shortlist.includes(record.id)) {
          commit({ ...s, shortlist: s.shortlist.filter((id) => id !== record.id) });
          return "removed";
        }
        if (s.shortlist.length >= SHORTLIST_MAX) return "full";
        commit({ ...s, names: { ...s.names, [record.id]: record }, shortlist: [...s.shortlist, record.id] });
        return "added";
      },
      addOwn: (name) => {
        const s = ref.current;
        const text = name.trim();
        if (!s || !text) return "empty";
        const id = nameId(text);
        if (s.shortlist.includes(id)) return "duplicate";
        if (s.shortlist.length >= SHORTLIST_MAX) return "full";
        const known = s.names[id];
        // a name that was already shown as a suggestion keeps its own record; a new one is "Yours"
        const record: NameRecord = known ?? { id, name: text, style: "Your name", origin: "Yours" };
        commit({ ...s, names: { ...s.names, [id]: record }, shortlist: [...s.shortlist, id] });
        return "added";
      },
      removeFromShortlist: (id) => update((s) => ({ ...s, shortlist: s.shortlist.filter((x) => x !== id) })),
      setFilters: (filters) => update((s) => ({ ...s, filters })),
      setNotes: (notes) => update((s) => ({ ...s, notes })),
      setAnswer: (questionId, answer, category) =>
        update((s) => ({ ...s, answers: { ...s.answers, [questionId]: answer }, lastCategory: category ?? s.lastCategory ?? null })),
      setPendingGate: (pendingGate) => update((s) => ({ ...s, pendingGate })),
    }),
    [ready, session, commit, update],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useSession(): SessionApi {
  const api = useContext(Ctx);
  if (!api) throw new Error("useSession must be used inside SessionProvider");
  return api;
}
