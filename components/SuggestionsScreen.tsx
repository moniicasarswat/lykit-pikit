"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BatchDots } from "@/components/BatchDots";
import { FilterChip } from "@/components/FilterChip";
import { FiltersBar } from "@/components/FiltersBar";
import { LoadMoreCta } from "@/components/LoadMoreCta";
import { NameCard, type NameCardArrangement } from "@/components/NameCard";
import { brandFor } from "@/components/nameLooks";
import { ShortlistFloat } from "@/components/ShortlistFloat";
import { COLLAPSED_HEIGHT, SuggestionBox } from "@/components/SuggestionBox";
import { Wordmark } from "@/components/Wordmark";
import { toNameCard } from "@/lib/adapters";
import { mockNameProvider } from "@/lib/providers/mock";
import { gateSlotAfter, nextUnanswered, questionById } from "@/lib/questions";
import { recordsOf } from "@/lib/session/session";
import { useSession } from "@/lib/session/SessionProvider";
import { nameId, SESSION_BATCHES, SHORTLIST_MAX, type NameRecord } from "@/lib/types";

const SLIDE_MS = 500; // how long the older batch takes to slide out (keep in step with .batch-out in globals.css)
const FIELD_BOTTOM = 64; // the note box floats this far above the bottom of the window
const CTA_GAP = 24; // clear space between the top of the note box and the floating CTA above it

// Where the header sits inside the 410x338 box each card occupies in the Figma stage (x is the same for all).
const CARD_POSITION: Record<NameCardArrangement, string> = {
  "chips-above-left": "absolute left-[55px] top-[96px]",
  "chips-below-right": "absolute left-[55px] top-[156px]",
  "chips-above-right": "absolute left-[55px] top-[96px]",
};

function ArrowButton({ side, disabled, onClick }: { side: "left" | "right"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === "left" ? "Previous names" : "Next names"}
      className={
        "fixed top-[47%] z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--namegame-accent-dark)] shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)] outline-none transition-[opacity,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] disabled:cursor-default disabled:opacity-30 disabled:hover:translate-y-0 " +
        (side === "left" ? "left-3 sm:left-5" : "right-3 sm:right-5")
      }
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d={side === "left" ? "M12 4 6 10l6 6" : "M8 4l6 6-6 6"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

type SuggestionsScreenProps = {
  /** False when a page that draws this screen behind a question overlay already marks it as the underlay (/questions). */
  underlayId?: boolean;
  /** Called by "Tell us more about your business" (that screen is not defined yet). */
  onTellUs?: () => void;
  /** Called by "I have my own name" (the own-name flow is not built yet). */
  onOwnName?: () => void;
};

/**
 * The name suggestions page, built from the Figma frame `A · Stage with side shortlist` (node 87:884)
 * and its open-drawer version (node 118:1845): a wordmark and batch counter, the applied filters,
 * three name cards in three arrangements, the note box, and a shortlist drawer on the right.
 * The batches, the shortlist, the filters and the notes live in the session (lib/session); this screen keeps only what
 * is on screen right now (the slide between batches, the limit message).
 */
export function SuggestionsScreen({ underlayId = true, onTellUs, onOwnName }: SuggestionsScreenProps) {
  const router = useRouter();
  const { session, setView, addBatch, toggleShortlist, addOwn, removeFromShortlist, setFilters, setNotes, setAnswer, setPendingGate } = useSession();
  const [limitMessage, setLimitMessage] = useState(false);
  const [leaving, setLeaving] = useState<{ batch: number; dir: "left" | "right" } | null>(null); // the batch sliding out, and which way
  const busy = useRef(false);

  const batches = session ? session.batches.map((ids) => recordsOf(session, ids)) : [];
  const loaded = batches.length;
  const view = session?.view ?? 0;
  const batch = batches[view - 1] ?? [];

  useEffect(() => {
    if (leaving === null) return;
    const t = setTimeout(() => setLeaving(null), SLIDE_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  // A session started with names the user already has (the own-name flow) has no batch yet: bring in batch 1 when this page opens.
  const description = session?.description ?? null;
  useEffect(() => {
    if (!session || session.batches.length > 0 || busy.current) return;
    busy.current = true;
    mockNameProvider.nextBatch({ batchNumber: 1, description }).then((b) => {
      addBatch(b);
      busy.current = false;
    });
  }, [session, description, addBatch]);

  const go = (to: number) => {
    if (leaving !== null || to < 1 || to > loaded || to === view) return;
    setLeaving({ batch: view, dir: to > view ? "left" : "right" });
    setView(to);
  };

  // Asks the provider for the next batch (the stub answers at once) and slides it in (FR-SESS-6).
  const showNextBatch = async () => {
    if (leaving !== null || busy.current || loaded >= SESSION_BATCHES) return;
    busy.current = true;
    const next = await mockNameProvider.nextBatch({ batchNumber: loaded + 1, description });
    setLeaving({ batch: view, dir: "left" });
    addBatch(next);
    busy.current = false;
  };

  // Load more: after batch 3, 6 and 9 a question gate comes first (FR-Q-1); the batch follows once it is answered.
  const loadMore = () => {
    if (leaving !== null || busy.current || loaded >= SESSION_BATCHES || !session) return;
    const slot = gateSlotAfter(loaded);
    const question = slot ? nextUnanswered(session.answers) : null;
    if (slot && question) {
      setPendingGate({ slot, questionId: question });
      return;
    }
    void showNextBatch();
  };

  // The gate's two buttons. Both store the answer. Continue closes the gate and shows the batch; "More questions please"
  // asks the next unanswered question, or closes the gate when none is left.
  const answerGate = (questionId: number, answer: unknown, more: boolean) => {
    setAnswer(questionId, answer);
    const next = more && session ? nextUnanswered({ ...session.answers, [questionId]: answer }, questionId) : null;
    if (more && next && session?.pendingGate) {
      setPendingGate({ slot: session.pendingGate.slot, questionId: next });
      return;
    }
    setPendingGate(null);
    void showNextBatch();
  };

  if (!session) return null;

  const picked = (record: NameRecord) => session.shortlist.includes(record.id);

  // FR-SHORT-3: an 11th pick is blocked. (The "Replace a card" picker is not built yet.)
  const toggle = (record: NameRecord) => setLimitMessage(toggleShortlist(record) === "full");

  // A name typed into the shortlist: added as "Yours". A name already on the list is ignored; an 11th is blocked (FR-SHORT-3).
  const addOwnName = (name: string) => setLimitMessage(addOwn(name) === "full");

  const remove = (name: string) => {
    removeFromShortlist(nameId(name));
    setLimitMessage(false);
  };

  // A question waiting to be answered (it survives a refresh and Back/Forward, FR-NAV-3).
  const pending = session.pendingGate;
  const gateQuestion = pending ? questionById(pending.questionId) : undefined;

  const shortlistItems = session.shortlist
    .map((id) => session.names[id])
    .filter((r): r is NameRecord => Boolean(r))
    .map((r) => ({ name: r.name, tag: r.origin }));

  const renderRow = (rows: NameRecord[], old: boolean) => (
    <ul
      aria-label={old ? undefined : "Name suggestions"}
      className="flex flex-wrap items-start justify-center gap-4 min-[1280px]:h-[clamp(338px,calc(100vh-322px),424px)] min-[1280px]:flex-nowrap"
    >
      {rows.map((record, i) => {
        const card = toNameCard(record, i);
        return (
          <li
            key={record.id}
            className={"relative h-[338px] w-[410px] shrink-0" + (card.arrangement === "chips-below-right" ? " min-[1280px]:self-end" : "")}
          >
            <NameCard
              className={CARD_POSITION[card.arrangement]}
              arrangement={card.arrangement}
              name={card.name}
              brand={card.brand}
              style={card.style}
              reasons={card.reasons}
              cardState="ready"
              domainChips={card.domainChips}
              selected={picked(record)}
              onToggleSelect={() => toggle(record)}
            />
          </li>
        );
      })}
    </ul>
  );

  return (
    <div id={underlayId ? "question-underlay" : undefined} className="relative min-h-screen overflow-x-hidden px-4 pb-0 pt-10 font-[family-name:var(--font-inter)] sm:px-14">
      {/* The filters sit in the top bar, between the wordmark and the empty right side (Figma node 90:93). From 1280px wide it is three columns (the middle one up to 821px, shrinking with the window); below that the filters drop under the wordmark. */}
      <header className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_minmax(0,821px)_1fr] xl:items-start xl:gap-6">
        <Wordmark className="justify-self-start" />
        <div className="flex w-full justify-center">
          {/* The Filters button, the applied filters and the notes (FR-STY-2, FR-NOTE-2). Changing a filter only affects later batches. */}
          <FiltersBar
            align="center"
            value={session.filters}
            onChange={setFilters}
            trailing={session.notes.map((n, i) => (
              <li key={`${i}-${n}`}>
                <FilterChip
                  label="Note"
                  value={n.length > 28 ? `${n.slice(0, 28)}…` : n}
                  onRemove={() => setNotes(session.notes.filter((_, j) => j !== i))}
                />
              </li>
            ))}
          />
        </div>
        <div aria-hidden="true" className="hidden xl:block" />
      </header>

      {/* Carousel status dots: one per batch shown so far, none on the first batch (FR-SESS-6). Centred under the filter row. From 1280px wide they float (so nothing below moves); on narrower windows they take a row of their own. */}
      {loaded > 1 && (
        <>
          <div className="pointer-events-none absolute left-1/2 top-[112px] z-0 hidden -translate-x-1/2 xl:block">
            <BatchDots current={view} total={loaded} />
          </div>
          <div className="mt-4 flex justify-center xl:hidden">
            <BatchDots current={view} total={loaded} />
          </div>
        </>
      )}

      {/* The cards sit in the middle of the space between the top bar and the floating button and note box (the 220px at the bottom is kept clear for them). */}
      <main className="mx-auto mt-8 flex min-h-[calc(100vh-102px)] max-w-[1300px] flex-col items-center justify-center pb-[220px]">
        <h1 className="sr-only">Three names to start with</h1>

        {/* Three cards. Each sits in a 410 x 338 box like the Figma stage, with its header at that arrangement's height. */}
        {/* From 1280px wide the section fills the window height (between 338px and 424px): the first and last cards stick to its top and the second one to its bottom. Below that the cards wrap as before. */}
        <div className="relative">
          {leaving !== null && (
            <div aria-hidden="true" className={(leaving.dir === "left" ? "batch-out" : "batch-out-right") + " pointer-events-none absolute inset-0 flex justify-center"}>
              {renderRow(batches[leaving.batch - 1] ?? [], true)}
            </div>
          )}
          <div key={view} className={leaving === null ? undefined : leaving.dir === "left" ? "batch-in" : "batch-in-left"}>
            {renderRow(batch, false)}
          </div>
        </div>

        {/* Floats above the bottom of the window (64px up), so the page keeps room under the cards for it. */}
        <SuggestionBox onOwnName={onOwnName} />

        {/* Two floating arrows move between the batches loaded so far; they appear once there is a second batch. */}
        {loaded > 1 && (
          <>
            <ArrowButton side="left" disabled={view <= 1} onClick={() => go(view - 1)} />
            <ArrowButton side="right" disabled={view >= loaded} onClick={() => go(view + 1)} />
          </>
        )}

        {/* Floats 24px above the note box and moves up when the box opens. */}
        <div className="fixed left-1/2 z-20 -translate-x-1/2" style={{ bottom: `calc(${FIELD_BOTTOM + CTA_GAP}px + var(--note-box-height, ${COLLAPSED_HEIGHT}px))` }}>
          <LoadMoreCta onLoadMore={loadMore} onTellUs={onTellUs} />
        </div>
      </main>

      <ShortlistFloat
        items={shortlistItems}
        max={SHORTLIST_MAX}
        brandFor={brandFor}
        onRemove={remove}
        onAddOwn={addOwnName}
        onCompare={() => router.push("/compare")}
      />

      {gateQuestion?.render({
        onContinue: (a) => answerGate(gateQuestion.id, a, false),
        onMore: (a) => answerGate(gateQuestion.id, a, true),
      })}

      {limitMessage && (
        <p
          role="status"
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-[#141A0A] px-4 py-3 text-sm text-white shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]"
        >
          You&apos;ve reached the limit of {SHORTLIST_MAX}. Remove a name to pick another.
        </p>
      )}
    </div>
  );
}
