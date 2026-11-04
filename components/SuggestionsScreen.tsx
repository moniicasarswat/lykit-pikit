"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";

import { BatchDots } from "@/components/BatchDots";
import { FiltersBar, type FilterState } from "@/components/FiltersBar";
import { LoadMoreCta } from "@/components/LoadMoreCta";
import { NameCard, type NameCardArrangement } from "@/components/NameCard";
import { brandFor } from "@/components/nameLooks";
import { QuestionLimitContext, QuestionLoadingContext } from "@/components/QuestionCta";
import { QuestionCloseContext } from "@/components/QuestionFrame";
import { ShortlistFloat } from "@/components/ShortlistFloat";
import { StatusLine } from "@/components/StatusLine";
import { COLLAPSED_HEIGHT, SuggestionBox } from "@/components/SuggestionBox";
import { Wordmark } from "@/components/Wordmark";
import { toNameCard } from "@/lib/adapters";
import { useDomainChecks } from "@/lib/domainChecks";
import { mockNameProvider } from "@/lib/providers/mock";
import { withRetry } from "@/lib/providers/retry";
import { filtersFromAnswer } from "@/lib/answerFilters";
import { pickNextQuestion, questionById } from "@/lib/questions";
import { gateDue, gatesAskedOf, recordsOf, type BatchSource } from "@/lib/session/session";
import { useSession } from "@/lib/session/SessionProvider";
import { regionalLanguageOf } from "@/lib/countries";
import { BATCH_SIZE, DEFAULT_ENDINGS, nameId, SESSION_BATCHES, SHORTLIST_MAX, type NameRecord } from "@/lib/types";

const SLIDE_MS = 500; // how long the older batch takes to slide out (keep in step with .batch-out in globals.css)
const INTRO_MS = 150; // the first batch has no older batch to wait for: its first name box pops after this short pause
const POP_STEP_MS = 160; // the gap between one new card popping out and the next
const POP_MS = 520; // how long one name box takes to pop (keep in step with .batch-pop in globals.css)
const RISE_STEP_MS = 80; // the gap between one card's chips and reasons rising out of its name box and the next card's
const RISE_MS = 560; // how long they take to rise (keep in step with .card-rise in globals.css)
// The session whose first batch has already popped in on this page. A module variable: it survives moving to Compare and back (no replay), and a refresh starts it over.
let introPlayedFor: string | null = null;
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const FIELD_BOTTOM = 44; // the note box floats this far above the bottom of the window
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
        "fixed top-[47%] z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--namegame-accent-dark)] shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)] outline-none transition-[opacity,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] disabled:cursor-default disabled:opacity-50 disabled:hover:translate-y-0 " +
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
  const { session, setView, addBatch, toggleShortlist, addOwn, removeFromShortlist, setFilters, setNotes, setAnswer, setPendingGate, setCheckEndings } = useSession();
  const [limitMessage, setLimitMessage] = useState(false);
  const [leaving, setLeaving] = useState<{ batch: number; dir: "left" | "right" } | null>(null); // the batch sliding out, and which way
  // A new batch pops out of the background, but only once the old one has left, and its cards pop one by one in a random order.
  // `order[i]` is the place of card i in that order (0 first).
  const [pop, setPop] = useState<{ order: number[]; intro?: boolean } | null>(null);
  const busy = useRef(false);

  const batches = session ? session.batches.map((ids) => recordsOf(session, ids)) : [];
  const loaded = batches.length;
  const view = session?.view ?? 0;
  const batch = batches[view - 1] ?? [];
  // The domain check of every name shown so far: a card reads "Checking domains" until its own check is done (FR-CARD-3).
  const { checkFor, retryFor } = useDomainChecks(batches.flat().map((r) => r.name), session?.checkEndings ?? DEFAULT_ENDINGS);
  useEffect(() => {
    if (leaving === null) return;
    const t = setTimeout(() => setLeaving(null), SLIDE_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  // The first batch pops in the same way as every later one, when this page opens on it: there is no older batch to wait for, so
  // the name boxes start after a short pause. Not on the review page (/questions), and not again when coming back from Compare.
  useIsoLayoutEffect(() => {
    if (!session || !underlayId || loaded !== 1 || view !== 1 || introPlayedFor === session.id) return;
    introPlayedFor = session.id;
    setPop({ order: Array.from({ length: BATCH_SIZE }, (_, i) => i).sort(() => Math.random() - 0.5), intro: true });
  }, [session, underlayId, loaded, view]);

  useEffect(() => {
    if (pop === null) return;
    const t = setTimeout(() => setPop(null), (pop.intro ? INTRO_MS : SLIDE_MS) + (pop.order.length - 1) * POP_STEP_MS + POP_MS + (pop.order.length - 1) * RISE_STEP_MS + RISE_MS);
    return () => clearTimeout(t);
  }, [pop]);

  const description = session?.description ?? null;
  // Which button is waiting for a batch: Load more, or the side of a question screen's button that was pressed (the loading plan in docs/progress.md, sections 5 and 6).
  const [loadingSide, setLoadingSide] = useState<"load" | "continue" | "more" | null>(null);
  const [loadError, setLoadError] = useState(false);
  // Set when the batch on screen needed names that do not match the asked domain endings to be filled up to three (the visitor is asked to switch).
  const [fillNote, setFillNote] = useState<"any" | "all" | null>(null);
  // The question the "Tell us" button opened (its id), and a short note when no question is left to ask.
  const [tellQuestion, setTellQuestion] = useState<number | null>(null);
  const [tellAsked, setTellAsked] = useState<1 | 2>(1);
  // How many questions the visitor has answered through "Tell us" since the batch on screen arrived. After two, "Tell us" is gone and the
  // floating button is a single, normal "Load more" until the next batch arrives.
  const [tellCount, setTellCount] = useState(0);
  useEffect(() => {
    setTellCount(0);
  }, [loaded]);
  const [nothingToAsk, setNothingToAsk] = useState(false);
  useEffect(() => {
    if (!nothingToAsk) return;
    const t = setTimeout(() => setNothingToAsk(false), 3500);
    return () => clearTimeout(t);
  }, [nothingToAsk]);
  const [comparing, startCompare] = useTransition();

  const go = (to: number) => {
    if (leaving !== null || to < 1 || to > loaded || to === view) return;
    setPop(null);
    setLeaving({ batch: view, dir: to > view ? "left" : "right" });
    setView(to);
  };

  // Asks the provider for the next batch and slides it in (FR-SESS-6). The button that was pressed shows loading until the batch
  // is here, and the cards on screen stay as they are. One automatic retry, then a message; the batch number does not advance (FR-GEN-14, FR-SESS-5).
  // An open question screen closes when the batch arrives, or when it could not be made (the answer is kept either way).
  const showNextBatch = async (side: "load" | "continue" | "more", source: BatchSource = "more", latest?: { notes?: string[]; filters?: FilterState; answers?: Record<number, unknown> }) => {
    if (leaving !== null || busy.current || loaded >= SESSION_BATCHES) {
      if (session?.pendingGate) setPendingGate(null);
      setTellQuestion(null);
      return;
    }
    busy.current = true;
    setLoadError(false);
    setLoadingSide(side);
    try {
      // The batch is made with the visitor's suggestions, filters and answers; `latest` carries a suggestion or filter that was just added and is not in `session` yet.
      const input = {
        batchNumber: loaded + 1,
        description,
        notes: latest?.notes ?? session?.notes,
        filters: latest?.filters ?? session?.filters,
        answers: latest?.answers ?? session?.answers,
        readSuggestion: latest?.notes !== undefined,
      };
      const next = await withRetry(() => mockNameProvider.nextBatch(input));
      // A random order for the cards to pop in (a shuffle of 0, 1, 2).
      const order = Array.from({ length: BATCH_SIZE }, (_, i) => i).sort(() => Math.random() - 0.5);
      setPop({ order });
      setLeaving({ batch: view, dir: "left" });
      addBatch(next.names, source, next.analysis);
      setFillNote(next.note ? (next.analysis?.endingMatch ?? latest?.filters?.endingMatch ?? session?.endingMatch ?? "any") : null);
    } catch {
      setLoadError(true);
    } finally {
      if (session?.pendingGate) setPendingGate(null);
      setTellQuestion(null); // a question opened with "Tell us" closes when its batch is here (or could not be made)
      busy.current = false;
      setLoadingSide(null);
    }
  };

  // Load more: 3 batches after the last gate (or after the last filter or suggestion batch) a question gate comes first (FR-Q-1); the batch follows once it is answered.
  const loadMore = () => {
    if (leaving !== null || busy.current || loaded >= SESSION_BATCHES || !session) return;
    const slot = gateDue(session) ? ((gatesAskedOf(session) + 1) as 1 | 2 | 3) : null;
    // One question per gate, in turns by category (A, B, C); a question already answered by a filter waits until no other is left.
    const question = slot ? pickNextQuestion({ answers: session.answers, filters: session.filters, lastCategory: session.lastCategory ?? null }) : null;
    if (slot && question) {
      setPendingGate({ slot, questionId: question.id, asked: 1 });
      return;
    }
    void showNextBatch("load");
  };

  // The gate's two buttons. Both store the answer (and the category it was in, so the turn moves on: A, B, C). Continue closes the
  // gate and shows the batch; "Ask more questions please" asks the next question in the same turns, or closes the gate when none is left.
  const sameEndings = (a: FilterState, b: FilterState) =>
    a.endings.length === b.endings.length && a.endings.every((e) => b.endings.includes(e)) && (a.endingMatch ?? "any") === (b.endingMatch ?? "any");

  // An answer also updates the filter it speaks for (lib/answerFilters.ts): the region, the style chips, the length or the Extension endings.
  // Returns the filters to use from here on (the same object when nothing changed). It sets the filters directly, so no batch is asked for here.
  const applyAnswerFilters = (questionId: number, answer: unknown): FilterState | undefined => {
    if (!session) return undefined;
    const next = filtersFromAnswer(questionId, answer, session.filters);
    if (next === session.filters) return session.filters;
    setFilters(next);
    if (!sameEndings(next, session.filters)) setCheckEndings(next.endings, next.endingMatch ?? "any");
    return next;
  };

  const answerGate = (questionId: number, answer: unknown, more: boolean) => {
    const category = questionById(questionId)?.category;
    setAnswer(questionId, answer, category);
    const filters = applyAnswerFilters(questionId, answer);
    const next =
      more && session
        ? pickNextQuestion({ answers: { ...session.answers, [questionId]: answer }, filters: filters ?? session.filters, lastCategory: category ?? session.lastCategory ?? null })
        : null;
    // At most two questions at a time: the second one has no "Ask more", so a third is never asked here.
    const askedNow = session?.pendingGate?.asked ?? 1;
    if (more && next && session?.pendingGate && askedNow < 2) {
      setPendingGate({ slot: session.pendingGate.slot, questionId: next.id, asked: 2 });
      return;
    }
    // Continue (or "More" with nothing left to ask): the question screen stays open, its button loading, until the batch is here.
    void showNextBatch(more ? "more" : "continue", "gate", { filters, answers: { ...session?.answers, [questionId]: answer } });
  };

  // A filter applied (the Filters dialog's Apply, or an Extension change) or a suggestion added makes a new batch, and the next question
  // comes 3 batches after it (the batch itself does not count). A change made while a batch is loading just applies from the next one.
  const applyFilters = (next: FilterState) => {
    setFilters(next);
    if (!session || JSON.stringify(next) === JSON.stringify(session.filters)) return;
    if (session.pendingGate || busy.current || leaving !== null || loaded >= SESSION_BATCHES) return;
    void showNextBatch("load", "change", { filters: next });
  };
  const submitSuggestion = (text: string): "added" => {
    if (!session) return "added";
    const notes = [...session.notes, text];
    setNotes(notes);
    if (!session.pendingGate && !busy.current && leaving === null && loaded < SESSION_BATCHES) void showNextBatch("load", "change", { notes });
    return "added";
  };

  // A session with no batch yet (a refresh, or a link opened some other way than from Compare, which makes batch 1 first):
  // bring in batch 1 when this page opens, the Load more button loading meanwhile.
  useEffect(() => {
    if (!session || session.batches.length > 0 || busy.current || loadError) return;
    void showNextBatch("load");
  });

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

  // "Tell us more about your business": opens the next question in the turns (A, B, C) as an overlay, the same screens as the gate.
  // Unlike the gate it is not in the way of anything, but its last answer makes a new batch, like an applied filter: the answers so far are used,
  // the batch is the starting point (it does not count), and the next gate question comes 3 batches after it. "Ask more" opens the next question first;
  // the cross closes the overlay with no batch.
  const askQuestion = (answer: unknown, id: number, more: boolean) => {
    const category = questionById(id)?.category;
    const answers = { ...session.answers, [id]: answer };
    setAnswer(id, answer, category);
    const filters = applyAnswerFilters(id, answer);
    setTellCount((n) => n + 1);
    const next = more && tellAsked < 2 ? pickNextQuestion({ answers, filters: filters ?? session.filters, lastCategory: category ?? session.lastCategory ?? null }) : null;
    if (next) {
      setTellAsked(2);
      setTellQuestion(next.id);
      return;
    }
    // The question screen stays open, its button loading, until the batch is here (it closes then, see showNextBatch).
    void showNextBatch(more ? "more" : "continue", "change", { answers, filters });
  };
  const tellUs = () => {
    if (session.pendingGate || busy.current) return;
    const next = pickNextQuestion({ answers: session.answers, filters: session.filters, lastCategory: session.lastCategory ?? null });
    if (next) {
      setTellAsked(1);
      setTellQuestion(next.id);
    } else setNothingToAsk(true);
  };
  const tellQ = tellQuestion !== null && !gateQuestion ? questionById(tellQuestion) : undefined;

  // The question on screen is the last of its overlay when it is the second one, or when no other question is left to ask after it:
  // its button is then a single "Continue" (no "Ask more").
  const shownQuestion = gateQuestion ?? tellQ;
  const shownAsked = gateQuestion ? (pending?.asked ?? 1) : tellAsked;
  const lastOne =
    !!shownQuestion &&
    (shownAsked >= 2 ||
      pickNextQuestion({ answers: { ...session.answers, [shownQuestion.id]: true }, filters: session.filters, lastCategory: shownQuestion.category }) === null);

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
        const card = toNameCard(record, i, checkFor(record.name));
        return (
          <li
            key={record.id}
            // While a new batch pops in: each name box waits until the old batch has left, then for its turn in the random order;
            // once the last name box is up, the chips area and reasons panel of each card rise out of it, in the same order.
            style={
              !old && pop
                ? ({
                    "--pop-delay": `${(pop.intro ? INTRO_MS : SLIDE_MS) + (pop.order[i] ?? i) * POP_STEP_MS}ms`,
                    "--rise-delay": `${(pop.intro ? INTRO_MS : SLIDE_MS) + (pop.order.length - 1) * POP_STEP_MS + POP_MS + (pop.order[i] ?? i) * RISE_STEP_MS}ms`,
                  } as React.CSSProperties)
                : undefined
            }
            className={"relative h-[338px] w-[410px] shrink-0" + (card.arrangement === "chips-below-right" ? " min-[1280px]:self-end" : "")}
          >
            <NameCard
              className={CARD_POSITION[card.arrangement]}
              arrangement={card.arrangement}
              name={card.name}
              brand={card.brand}
              style={card.style}
              reasons={card.reasons}
              cardState={card.cardState}
              domainChips={card.domainChips}
              domainWord={card.domainWord}
              onRetryDomainCheck={() => retryFor(record.name)}
              selected={picked(record)}
              onToggleSelect={() => toggle(record)}
            />
          </li>
        );
      })}
    </ul>
  );

  const page = (
    <div id={underlayId ? "question-underlay" : undefined} className="relative min-h-screen overflow-x-hidden px-4 pb-0 pt-10 font-[family-name:var(--font-inter)] sm:px-12">
      {/* The filters sit in the top bar, between the wordmark and the empty right side (Figma node 90:93). From 1280px wide it is three columns (the middle one up to 821px, shrinking with the window); below that the filters drop under the wordmark. */}
      <header className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_minmax(0,821px)_1fr] xl:items-start xl:gap-6">
        <Wordmark className="justify-self-start" />
        <div className="flex w-full justify-center">
          {/* The Filters button and the applied filters (FR-STY-2). Applying a filter loads a new batch. Suggestions are saved but not shown as chips. */}
          <FiltersBar
            align="center"
            value={session.filters}
            onChange={applyFilters}
            onApplyEndings={setCheckEndings}
            regional={session.country === undefined ? undefined : { available: Boolean(regionalLanguageOf(session.country)), language: regionalLanguageOf(session.country)?.replace(/ \(.*$/, "") }}
            extraBusinessTypes={session.businessTypeExtras}
            busy={loadingSide !== null}
          />
        </div>
        <div aria-hidden="true" className="hidden xl:block" />
      </header>

      {/* Carousel status dots: one per batch shown so far, none on the first batch (FR-SESS-6). Centred in the gap under the note box at the bottom of the window (the box floats `FIELD_BOTTOM` above the bottom edge); out of the flow, so nothing moves. */}
      {loaded > 1 && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-30 -translate-x-1/2">
          <BatchDots current={view} total={loaded} />
        </div>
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
          <div key={view} className={pop !== null ? "batch-pop" : leaving === null ? undefined : leaving.dir === "left" ? "batch-in" : "batch-in-left"}>
            {renderRow(batch, false)}
          </div>
        </div>

        {/* Floats above the bottom of the window (44px up), so the page keeps room under the cards for it. */}
        <SuggestionBox onSubmit={submitSuggestion} busy={loadingSide !== null} />

        {/* Two floating arrows move between the batches loaded so far; they appear once there is a second batch. */}
        {loaded > 1 && (
          <>
            <ArrowButton side="left" disabled={view <= 1} onClick={() => go(view - 1)} />
            <ArrowButton side="right" disabled={view >= loaded} onClick={() => go(view + 1)} />
          </>
        )}

        {/* Floats 24px above the note box and moves up when the box opens. */}
        <div className="fixed left-1/2 z-20 -translate-x-1/2" style={{ bottom: `calc(${FIELD_BOTTOM + CTA_GAP}px + var(--note-box-height, ${COLLAPSED_HEIGHT}px))` }}>
          {/* One line above the button: what is happening, or that it failed. Out of the flow, so it moves nothing. */}
          <div className="pointer-events-none absolute bottom-full left-1/2 mb-3 w-max -translate-x-1/2">
            {nothingToAsk ? (
              <StatusLine>No more questions to ask</StatusLine>
            ) : loadError ? (
              <StatusLine tone="error">Something went wrong, try again</StatusLine>
            ) : fillNote ? (
              // The domain rule had to be relaxed for this batch: say what to switch (a note, not an error).
              <StatusLine tone="warning" className="max-w-[min(90vw,520px)]">
                {fillNote === "all"
                  ? "Not enough names are free in all of those endings. Switch to Any or pick fewer endings for better availability."
                  : "Few names are free in these endings. Try other endings for better availability."}
              </StatusLine>
            ) : (
              null
            )}
          </div>
          <LoadMoreCta onLoadMore={loadMore} onTellUs={onTellUs ?? tellUs} loading={loadingSide !== null} single={tellCount >= 2} />
        </div>
      </main>

      <ShortlistFloat
        items={shortlistItems}
        max={SHORTLIST_MAX}
        brandFor={brandFor}
        onRemove={remove}
        onAddOwn={addOwnName}
        onCompare={() => startCompare(() => router.push("/compare"))}
        comparing={comparing}
      />
    </div>
  );

  return (
    <>
      {page}

      {/* The question sits beside the page, not inside it: the page is switched off (inert) while a question is open. */}
      <QuestionLimitContext.Provider value={lastOne}>
      <QuestionLoadingContext.Provider value={loadingSide === "continue" || loadingSide === "more" ? loadingSide : null}>
        {gateQuestion?.render({
          onContinue: (a) => answerGate(gateQuestion.id, a, false),
          onMore: (a) => answerGate(gateQuestion.id, a, true),
        })}
        {/* A question the visitor opened with "Tell us" has a cross that closes it without an answer; a gate question has none. */}
        <QuestionCloseContext.Provider value={() => setTellQuestion(null)}>
          {tellQ?.render({
            onContinue: (a) => askQuestion(a, tellQ.id, false),
            onMore: (a) => askQuestion(a, tellQ.id, true),
          })}
        </QuestionCloseContext.Provider>
      </QuestionLoadingContext.Provider>
      </QuestionLimitContext.Provider>

      {limitMessage && (
        <p
          role="status"
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-[#141A0A] px-4 py-3 text-sm text-white shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)]"
        >
          You&apos;ve reached the limit of {SHORTLIST_MAX}. Remove a name to pick another.
        </p>
      )}
    </>
  );
}
