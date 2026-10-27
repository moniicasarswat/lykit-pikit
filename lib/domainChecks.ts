"use client";

import { useEffect, useSyncExternalStore } from "react";

import { MOCK_TIMING } from "@/lib/mock/timing";
import { mockDomainProvider } from "@/lib/providers/mock";
import { nameId, type DomainResult, type NameRecord } from "@/lib/types";

/**
 * Domain checks as the screens see them (docs/03-PRD-humanized.md FR-CARD-3, FR-CARD-4, FR-DOM-5): a name starts as
 * "checking", then becomes "ready" with its results, or "failed" if the provider errors or takes longer than about
 * 8 seconds. Results are kept for the whole tab, so a name checked on the suggestions page is already known on Compare,
 * and only endings that were never asked for are checked when the Extension changes. Chips are drawn only for "ready".
 */

export type DomainCheck =
  | { status: "checking" }
  | { status: "failed" }
  | { status: "ready"; results: DomainResult[] };

type Entry = { status: "checking" | "failed" } | { status: "ready"; result: DomainResult };

const cache = new Map<string, Entry>(); // one entry per name and ending
const listeners = new Set<() => void>();
let version = 0;

const keyOf = (name: string, ending: string) => nameId(name) + "|" + ending;

/**
 * The word a name's domain is built from when it is a prefix or suffix version of the name ("letshyphen" for "Hyphen"). SessionProvider registers a batch
 * when it is added (and the tab's names when the session is restored); the checks, keyed by the name as before, then ask the registries about that word.
 */
const domainWords = new Map<string, string>();
export function registerDomainWords(records: readonly NameRecord[]) {
  for (const r of records) if (r.domainWord) domainWords.set(nameId(r.name), r.domainWord);
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getVersion = () => version;
const emit = () => {
  version += 1;
  listeners.forEach((l) => l());
};

async function run(name: string, endings: string[]) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const results = await Promise.race([
      mockDomainProvider.check(domainWords.get(nameId(name)) ?? name, endings),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("The domain check took too long.")), MOCK_TIMING.domainTimeoutMs);
      }),
    ]);
    for (const r of results) cache.set(keyOf(name, r.ending), { status: "ready", result: r });
    for (const e of endings) if (!results.some((r) => r.ending === e)) cache.set(keyOf(name, e), { status: "failed" });
  } catch {
    for (const e of endings) cache.set(keyOf(name, e), { status: "failed" });
  } finally {
    clearTimeout(timer);
  }
  emit();
}

/** Starts the checks nobody has asked for yet (an ending already checking, ready or failed is left alone). */
function request(name: string, endings: readonly string[]) {
  const missing = endings.filter((e) => !cache.has(keyOf(name, e)));
  if (missing.length === 0) return;
  for (const e of missing) cache.set(keyOf(name, e), { status: "checking" });
  emit();
  void run(name, missing);
}

/** Runs the failed checks of one name again, and only those (FR-CARD-4). */
function retry(name: string, endings: readonly string[]) {
  const failed = endings.filter((e) => cache.get(keyOf(name, e))?.status === "failed");
  for (const e of failed) cache.delete(keyOf(name, e));
  request(name, failed);
}

function checkOf(name: string, endings: readonly string[]): DomainCheck {
  const entries = endings.map((e) => cache.get(keyOf(name, e)));
  if (entries.some((x) => x?.status === "failed")) return { status: "failed" };
  if (entries.some((x) => !x || x.status === "checking")) return { status: "checking" };
  return { status: "ready", results: entries.map((x) => (x as { result: DomainResult }).result) };
}

/**
 * The checks for these names and endings. The check of a name begins when it first shows up; a name never checked reads as
 * "checking" from its first render, so no card flashes chips it has not earned. Returns the state of a name, and a retry.
 */
export function useDomainChecks(names: readonly string[], endings: readonly string[]) {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  const namesKey = names.join("\u0000");
  const endingsKey = endings.join(",");

  useEffect(() => {
    for (const n of namesKey ? namesKey.split("\u0000") : []) request(n, endingsKey ? endingsKey.split(",") : []);
  }, [namesKey, endingsKey]);

  // Not memoised: every change in the cache re-renders the screen (useSyncExternalStore above), and these read it fresh.
  const checkFor = (name: string) => checkOf(name, endings);
  const retryFor = (name: string) => retry(name, endings);
  return { checkFor, retryFor };
}
