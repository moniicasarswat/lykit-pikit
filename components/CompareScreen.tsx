"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import { CompareAddCard } from "@/components/CompareAddCard";
import { CompareCard, type CompareCardData } from "@/components/CompareCard";
import { StandoutChip } from "@/components/CompareParts";
import { StatusLine } from "@/components/StatusLine";
import { EMPTY_FILTERS, FiltersBar, type FilterState } from "@/components/FiltersBar";
import { Wordmark } from "@/components/Wordmark";
import { toCompareCard } from "@/lib/adapters";
import { useDomainChecks } from "@/lib/domainChecks";
import { liveEnabled, scoreNames } from "@/lib/providers/live";
import { mockNameProvider } from "@/lib/providers/mock";
import { withRetry } from "@/lib/providers/retry";
import { shortlistRecords } from "@/lib/session/session";
import { useSession } from "@/lib/session/SessionProvider";
import { DEFAULT_ENDINGS, nameId, SHORTLIST_MAX } from "@/lib/types";

type StandoutKey = "endings" | "easy" | "fit" | "memorable";

const freeCount = (c: CompareCardData) => c.domains.filter((d) => d.status === "available").length;

// Who leads each measure: every name that has the best value (ties all count). The PRD shows bands and never ranks
// names, so standouts are a new idea that needs a decision (docs/progress.md, Compare screen).
const STANDOUTS: { key: StandoutKey; title: string; score: (c: CompareCardData) => number }[] = [
  { key: "endings", title: "Most endings free", score: freeCount },
  { key: "easy", title: "Easiest to say", score: (c) => c.easyToSay },
  { key: "fit", title: "Strongest fit", score: (c) => c.fit },
  { key: "memorable", title: "Most memorable", score: (c) => c.memorable },
];

/**
 * The Compare screen (docs/03-PRD-humanized.md section 6.11, docs/01-user-flow.md section 9), built from the Figma frame
 * `Compare screen · all cards in the Milletly card design` (node 404:89): the wordmark, a strip of standouts and one card
 * per name with every fact on it. The names are the session's shortlist (lib/session), so picking a card on the
 * suggestions page puts it here, and a name added here joins the same shortlist as "Yours". Removing a name unpicks it
 * (FR-CMP-6). The domain results and the pointers on each card are made-up (lib/mock); the header actions and the
 * Endings toolbar drawn in earlier Figma versions are not in the final frame, so they are not built.
 */
export function CompareScreen() {
  const router = useRouter();
  const { session, addOwn, addBatch, removeFromShortlist, setScores } = useSession();
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState(false);
  const [, startTransition] = useTransition();
  const [selected, setSelected] = useState<StandoutKey | null>(null);
  // The Extension filter from the suggestions screen. It starts with the three endings the cards show; ticking or removing endings changes the domains on every card, and with none chosen no domain shows.
  const [filters, setFilters] = useState<FilterState>({ ...EMPTY_FILTERS, endings: [...DEFAULT_ENDINGS] });

  const records = useMemo(() => (session ? shortlistRecords(session) : []), [session]);
  // A name added here, or an ending added to the Extension, is checked now and its row reads "Checking" until it is done; names that came from the suggestions page are already known (lib/domainChecks).
  const { checkFor, retryFor } = useDomainChecks(records.map((r) => r.name), filters.endings);
  const names = records.map((r) => toCompareCard(r, filters.endings, checkFor(r.name), liveEnabled));

  // The Extension chips set from the description (or by Check on the suggestions page) are the starting endings here, with their Any / All.
  const synced = useRef(false);
  useEffect(() => {
    if (synced.current || !session) return;
    synced.current = true;
    if (session.checkEndings && session.checkEndings.length > 0) setFilters({ ...EMPTY_FILTERS, endings: session.checkEndings, endingMatch: session.endingMatch });
  }, [session]);

  // Names without ratings (typed in) are rated by Gemini in one request (POST /api/score); until then their cards show quiet placeholders. A name
  // is asked for once: if Gemini leaves it out or the request fails, the Retry line below asks again.
  const [scoreState, setScoreState] = useState<"idle" | "scoring" | "failed">("idle");
  const asked = useRef<Set<string>>(new Set());
  const description = session?.description ?? "";
  const pendingKey = liveEnabled ? records.filter((r) => !r.scores && !asked.current.has(r.id)).map((r) => r.name).join("\u0000") : "";
  useEffect(() => {
    if (!pendingKey || !description || scoreState === "scoring") return;
    const list = pendingKey.split("\u0000");
    const timer = setTimeout(async () => {
      list.forEach((n) => asked.current.add(nameId(n)));
      setScoreState("scoring");
      try {
        const got = await withRetry(() => scoreNames(description, list));
        setScores(got);
        setScoreState(list.every((n) => got[nameId(n)]) ? "idle" : "failed");
      } catch {
        setScoreState("failed");
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [pendingKey, description, scoreState, setScores]);

  // Names still waiting for their ratings are left out of the standouts.
  const rated = names.filter((n) => !n.scoring);
  const leaders = {} as Record<StandoutKey, string[]>;
  for (const s of STANDOUTS) {
    const best = Math.max(...rated.map(s.score));
    leaders[s.key] = rated.filter((n) => s.score(n) === best).map((n) => n.name);
  }

  const lit = selected && names.length > 0 ? leaders[selected] : [];

  // The add card is never shorter than the card just before it, whatever that card shows (more or fewer domains).
  const gridRef = useRef<HTMLElement>(null);
  const [prevHeight, setPrevHeight] = useState<number | undefined>(undefined);
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll("article");
    const last = cards && cards.length ? cards[cards.length - 1] : null;
    if (!last) {
      setPrevHeight(undefined);
      return;
    }
    const ro = new ResizeObserver(() => setPrevHeight(Math.round(last.getBoundingClientRect().height)));
    ro.observe(last);
    return () => ro.disconnect();
  }, [records.length]);

  if (!session) return null;

  return (
    <div className="min-h-screen px-4 pb-16 pt-10 font-[family-name:var(--font-inter)] sm:px-12">
      {/* The wordmark sits at the page margin and the Extension control in the middle of the same row, as on the suggestions page; the content below stays in its centred column. */}
      <header className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_minmax(0,821px)_1fr] xl:items-start xl:gap-6">
        <Wordmark className="justify-self-start" />
        <div className="relative z-10 flex w-full justify-center">
          <FiltersBar only="extension" align="center" value={filters} onChange={setFilters} />
        </div>
        <div aria-hidden="true" className="hidden xl:block" />
      </header>
      <div className="mx-auto flex max-w-[1256px] flex-col gap-6">
        <h1 className="sr-only">Compare your shortlist</h1>

        {scoreState === "failed" && (
          <StatusLine tone="error">
            Couldn&apos;t rate some names.{" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => {
                asked.current.clear();
                setScoreState("idle");
              }}
            >
              Retry
            </button>
          </StatusLine>
        )}

        {names.length > 0 && (
          <section aria-label="Standouts" className="flex flex-wrap justify-end gap-2">
            {STANDOUTS.map((s) => (
              <StandoutChip
                key={s.key}
                label={s.title}
                selected={selected === s.key}
                onToggle={() => setSelected((cur) => (cur === s.key ? null : s.key))}
              />
            ))}
          </section>
        )}

        <section ref={gridRef} aria-label="Names" className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {names.map((n) => (
            <CompareCard
              key={n.name}
              data={n}
              highlighted={lit.includes(n.name)}
              dimmed={selected !== null && names.length > 1 && !lit.includes(n.name)}
              // Removing a name is the same as unpicking it (FR-CMP-6). Compare stays open even with fewer than 2 names.
              onRetryDomains={() => retryFor(n.name)}
              onRemove={() => removeFromShortlist(nameId(n.name))}
            />
          ))}
          <CompareAddCard
            minHeight={prevHeight}
            full={names.length >= SHORTLIST_MAX}
            onAdd={(name) => addOwn(name) === "added"}
            generating={generating}
            generateError={generateError}
            // Back to generating with everything kept (FR-CMP-7). A session that has no batch yet (the own-name flow) gets batch 1 first, here, so the names page opens filled; the button loads until it has opened.
            onGenerate={async () => {
              if (generating) return;
              setGenerating(true);
              setGenerateError(false);
              try {
                if (session.batches.length === 0) {
                  const first = await withRetry(() => mockNameProvider.nextBatch({ batchNumber: 1, description: session.description }));
                  addBatch(first.names, "more", first.analysis);
                }
                startTransition(() => router.push("/suggestions"));
              } catch {
                setGenerateError(true);
                setGenerating(false);
              }
            }}
          />
        </section>
      </div>
    </div>
  );
}
