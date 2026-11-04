"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { MicButton } from "@/components/MicButton";
import { StatusLine } from "@/components/StatusLine";
import { ProviderError } from "@/lib/providers/failure";
import { mockNameProvider } from "@/lib/providers/mock";
import { withRetry } from "@/lib/providers/retry";
import { looksUnrelated, UNRELATED_MESSAGE } from "@/lib/descriptionCheck";
import { useSession } from "@/lib/session/SessionProvider";
import { notchedBoxPath, useElementSize } from "@/components/notchedBox";
import { SplitCtaButton } from "@/components/SplitCtaButton";
import { useVoiceInput } from "@/components/useVoiceInput";
import { VoiceMeter } from "@/components/VoiceMeter";

// FR-DESC-2 in docs/03-PRD-humanized.md: the three fixed example prompts.
// They cycle inside the input as a placeholder (product owner, 2026-10-14).
const SUGGESTIONS = [
  "A neighbourhood bakery in Pune selling healthy millet cakes.",
  "A B2B app that helps small shops manage inventory.",
  "An online store for handmade travel journals, selling worldwide.",
];
const CYCLE_MS = 7000;
const MAX_LENGTH = 1000; // FR-DESC-1 (proposed)
// The 2-in-1 button stays hidden until the description has at least this many characters.
// FR-DESC-1 says there is no minimum length; this departs from it at the product owner's request.
const MIN_LENGTH = 20;

// The invisible pen's route: the centre line of each letter of "perfect" in Nanum Pen Script, traced
// from the font at 4x and simplified. Retraced bits are where a letter branches; they are already uncovered.
const PEN_PATHS = [
  "M0.0 16.0L1.0 16.5L5.3 14.3L9.8 13.8L11.8 14.5L12.8 16.5L12.8 18.3L11.8 20.5L9.0 23.0L6.5 23.8L6.0 19.3L5.5 18.5L6.8 25.0L7.0 32.8L6.8 25.3L5.8 25.3L6.8 25.3L6.8 23.5L9.0 23.0L11.8 20.5L12.8 18.3L12.5 15.5L11.0 14.0L7.5 13.8L3.8 14.8L1.3 16.5L0.0 16.5L0.0 17.0",
  "M27.3 23.5L25.5 25.0L23.5 25.8L21.5 25.8L19.5 25.0L18.0 22.8L17.8 21.3L18.5 17.3L21.3 15.5L23.3 15.5L24.8 16.0L25.8 17.8L25.5 18.8L23.8 19.5L18.0 20.3L23.8 19.5L25.5 18.8L25.8 18.0L25.5 16.8L23.3 15.5L21.3 15.5L18.8 17.3",
  "M31.8 15.8L32.8 21.5L34.0 22.3L35.0 21.5L36.3 18.5L39.0 15.8L42.0 14.3L39.0 15.8L35.8 19.3L35.0 21.8L33.8 22.8L34.0 26.5L33.8 22.8L34.8 21.8L34.0 22.3L32.8 21.8",
  "M46.0 20.3L49.5 19.8L47.8 10.8L49.3 8.5L51.3 8.0L54.0 9.0L55.3 10.8L54.0 9.0L51.3 8.0L49.8 8.3L48.3 9.5L47.8 12.5L49.5 19.5L56.3 19.5L53.5 19.3L50.8 19.8L51.0 23.0L52.5 27.0L52.0 30.3L52.5 27.0L51.0 23.0L50.8 19.8L49.5 20.0",
  "M70.5 23.5L68.8 25.0L66.8 25.8L64.8 25.8L62.8 25.0L61.3 22.8L61.0 21.3L61.8 17.3L64.5 15.5L66.5 15.5L68.0 16.0L69.0 17.8L68.8 18.8L67.0 19.5L61.3 20.3L67.0 19.5L68.8 18.8L69.0 18.0L68.8 16.8L66.5 15.5L64.5 15.5L62.0 17.3",
  "M82.5 17.5L82.3 16.8L81.0 16.3L79.0 16.3L77.5 17.0L75.5 19.8L75.3 23.8L75.8 24.8L77.5 26.0L81.8 25.8L85.3 24.0L80.8 26.0L76.8 25.8L75.3 24.0",
  "M89.0 20.3L93.3 19.5L93.8 12.5L93.3 19.3L98.5 19.5L93.3 19.8L93.0 27.5L93.3 28.5L94.5 29.0L97.3 28.3L102.5 25.0L97.3 28.3L94.5 29.0L93.5 28.8L93.0 27.5L93.0 20.5L93.5 19.5L89.8 20.3",
];

// The description typed so far. A module variable, so it survives moving to the names page or Compare and back to this screen,
// and is gone after a refresh (the page loads again and the module starts empty).
let draftDescription = "";

type EntryScreenProps = {
  /** Replaces the default for "Generate names" (start a session, show batch 1 on /suggestions). */
  onGenerate?: (description: string) => void;
  /** Replaces the default for "Analyze names I already have in mind" (start an own-name session, open /compare). */
  onOwnName?: (description: string) => void;
};

/**
 * The entry screen, built from the experiments in Figma (page `Entry screen v3`) on the
 * centred layout from the v2 frame `A2`. The progress path (E3) and the domain strip (E2) were
 * removed at the product owner's request on 2026-10-17:
 *  - E1: the input box with the mic docked in a notch; while listening a voice meter fills the box;
 *  - the 2-in-1 button stays hidden until the description is at least 20 characters long.
 */
export function EntryScreen({ onGenerate, onOwnName }: EntryScreenProps) {
  const router = useRouter();
  const { start, addBatch } = useSession();
  const [note, setNote] = useState(false);
  const [text, setText] = useState(draftDescription);
  useEffect(() => {
    draftDescription = text;
  }, [text]);
  const [active, setActive] = useState(0);
  const {
    listening,
    denied: micDenied,
    unavailable: voiceUnavailable,
    toggle: toggleVoice,
    getLevel,
  } = useVoiceInput({ text, setText, maxLength: MAX_LENGTH });
  const [boxRef, boxSize] = useElementSize<HTMLDivElement>();
  // While the mic is listening, the box follows the words as they are spoken: it scrolls to the newest text.
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = textareaRef.current;
    if (listening && t) t.scrollTop = t.scrollHeight;
  }, [text, listening]);

  // A screen that needs a session sends a visitor with none here with ?note=start (FR-NAV-2).
  useEffect(() => {
    setNote(new URLSearchParams(window.location.search).get("note") === "start");
  }, []);

  const busy = useRef(false);
  // Which button was pressed and is working. It stays set until the next screen has opened (the route change runs in a
  // transition), so the button keeps its loading state all the way (the loading plan in docs/progress.md, sections 2 and 3).
  const [working, setWorking] = useState<"generate" | "own" | null>(null);
  const [failed, setFailed] = useState(false);
  // The description is clearly not about a business, product or project: the message shows until the text changes.
  const [unrelated, setUnrelated] = useState(false);
  useEffect(() => setUnrelated(false), [text]);
  const [, startTransition] = useTransition();

  // While a request runs, the box and the mic are locked: the description is the request.
  const lockRef = useRef<HTMLDivElement>(null);
  const locked = working !== null;
  useEffect(() => {
    if (lockRef.current) lockRef.current.inert = locked;
  }, [locked]);

  // Both paths need the description first (20 characters or more), so the comparison can be read against the business.
  const generate = async () => {
    const description = text.trim();
    if (onGenerate) return onGenerate(description);
    if (busy.current) return;
    // A description that is clearly not about naming anything gets a gentle message under the button and no batch (FR-DESC-9).
    if (looksUnrelated(description)) {
      setUnrelated(true);
      return;
    }
    busy.current = true;
    setFailed(false);
    setWorking("generate");
    try {
      start("generate", description);
      // Batch 1 is made here, on this screen, so /suggestions opens already filled. One automatic retry, then the message (FR-GEN-14).
      const first = await withRetry(() => mockNameProvider.nextBatch({ batchNumber: 1, description }));
      addBatch(first.names, "more", first.analysis); // the analysis of the description becomes the filter and Extension chips
      // The route change runs in a transition, so the button keeps its loading look until the names page has opened.
      startTransition(() => router.push("/suggestions"));
    } catch (error) {
      // The AI read the description as not about anything that needs a name (FR-ANA-1, FR-DESC-9): the same gentle message, no batch.
      if (error instanceof ProviderError && error.kind === "off-topic") setUnrelated(true);
      else setFailed(true);
      setWorking(null);
      busy.current = false;
    }
  };
  const ownNames = () => {
    const description = text.trim();
    if (onOwnName) return onOwnName(description);
    if (busy.current) return;
    if (looksUnrelated(description)) {
      setUnrelated(true);
      return;
    }
    busy.current = true;
    setFailed(false);
    setWorking("own");
    start("own", description);
    startTransition(() => router.push("/compare"));
  };

  const empty = text === "";
  const ready = text.trim().length >= MIN_LENGTH;

  // One suggestion every 7 seconds while the box is empty.
  useEffect(() => {
    if (!empty) return;
    const id = setInterval(() => setActive((i) => (i + 1) % SUGGESTIONS.length), CYCLE_MS);
    return () => clearInterval(id);
  }, [empty]);

  // The mic always shows, even where the browser has no speech recognition (the PRD, FR-DESC-3, says to hide it
  // there; changed at the product owner's request on 2026-10-16). Tapping it in such a browser says so.
  const showMic = true;
  // The notch is cut around the mic's corner. Without a mic there is nothing to dock, so no notch.
  const notch = showMic && boxSize.w > 0 ? notchedBoxPath(boxSize.w, boxSize.h) : undefined;

  return (
    <div className="flex min-h-screen flex-col justify-between px-4 pb-8 pt-10 font-[family-name:var(--font-inter)] sm:px-12">
      <header>
        <span className="inline-block font-[family-name:var(--font-baloo)] text-[22px] font-medium leading-[30px] text-[var(--namegame-accent)]">
          Lyk it? Pik it!
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-[720px] flex-col items-center gap-10 py-4">
        {note && (
          <p role="status" className="rounded-full bg-[#EEF1DA] px-4 py-1.5 text-sm font-medium leading-5 text-[var(--namegame-accent-dark)]">
            Start a new search to continue
          </p>
        )}
        <div className="flex flex-col items-center gap-2 text-center">
          {/* "perfect" is written in between the two halves, then they close again (globals.css) */}
          <h1
            aria-label="Get a name!"
            className="inline-flex items-baseline font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[38px] text-[#141A0A]"
          >
            <span aria-hidden="true" className="namegame-half-left inline-block">Get a&nbsp;</span>
            <span
              aria-hidden="true"
              className="namegame-word-gap inline-block whitespace-nowrap font-[family-name:var(--font-hand)] text-[40px] font-normal leading-none text-[var(--namegame-accent)]"
              style={{ width: 0 }}
            >
              {/* An invisible pen scribbles over the word and uncovers it as it passes (the mask is the pen's path). */}
              <svg viewBox="0 0 112 48" className="block h-[1.2em] w-[2.8em] overflow-visible" style={{ marginBottom: -14 }}>
                <defs>
                  <mask id="namegame-pen-mask" maskUnits="userSpaceOnUse" x="-10" y="-10" width="140" height="70">
                    {PEN_PATHS.map((d, i) => (
                      <path
                        key={i}
                        className={"namegame-pen namegame-pen-" + i}
                        pathLength={1}
                        fill="none"
                        stroke="#fff"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={d}
                      />
                    ))}
                  </mask>
                </defs>
                <text x="0" y="34" fontSize="40" fill="currentColor" mask="url(#namegame-pen-mask)">
                  perfect
                </text>
              </svg>
            </span>
            <span aria-hidden="true" className="namegame-half-right inline-block">name!</span>
          </h1>
          <p className="text-base leading-6 text-[#95987D]">
            Drop the vibe of your brand,we&apos;ll cook the name
          </p>
        </div>

        {/* The input box: a white shape with a round notch cut from its bottom-left corner (Figma node 77:591) */}
        <div className="relative h-[176px] w-full max-w-[600px]">
          <div style={{ filter: "drop-shadow(0 8px 16px rgba(20,26,10,0.12))" }} className="h-full w-full">
            <div
              className="relative h-full w-full rounded-2xl bg-white"
              ref={boxRef}
              style={{ clipPath: notch }}
            >
              <div className="absolute left-6 right-6 top-6 h-20">
                <textarea
                  ref={textareaRef}
                  readOnly={locked}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={MAX_LENGTH}
                  aria-label="Tell us about your business"
                  className="namegame-scroll absolute inset-0 h-full w-full resize-none bg-transparent text-base leading-6 text-[#3F4636] outline-none"
                />
                {empty && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {listening ? (
                      <span className="absolute inset-x-0 top-0 text-base italic leading-6 text-[#B3B6A3]">Listening…</span>
                    ) : (
                      SUGGESTIONS.map((s, i) => (
                        <span
                          key={s}
                          className={
                            "absolute inset-x-0 top-0 text-base italic leading-6 text-[#B3B6A3] transition-opacity duration-500 motion-reduce:transition-none " +
                            (i === active ? "opacity-100" : "opacity-0")
                          }
                        >
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                )}
                {text.length >= 900 && (
                  <span className="absolute bottom-0 right-0 text-xs leading-4 text-[#95987D]">
                    {text.length} / {MAX_LENGTH}
                  </span>
                )}
              </div>

              {/* bottom row, beside the mic: the note, or the voice meter while listening */}
              <div className={"absolute bottom-1 right-6 flex h-8 items-center " + (showMic ? "left-[72px]" : "left-6")}>
                {listening ? (
                  <VoiceMeter className="w-full" getLevel={getLevel} />
                ) : (
                  showMic && (
                    // Wording from the Figma frame; FR-DESC-6 words it "Voice input is processed by your browser's speech service."
                    <p className="text-xs leading-4 text-[#95987D]">Your browser processes voice input.</p>
                  )
                )}
              </div>
            </div>
          </div>
          {showMic && (
            <div ref={lockRef} className="absolute -bottom-1 -left-1">
              <MicButton listening={listening} onClick={toggleVoice} />
            </div>
          )}
          {/* FR-DESC-5. Out of the layout flow (absolute) so showing and hiding it never moves the page. */}
          {(micDenied || voiceUnavailable) && (
            <p role="status" className="absolute left-0 right-0 top-full mt-2 text-center text-sm leading-5 text-[#95987D]">
              {voiceUnavailable
                ? "Voice input isn't available in this browser. You can still type your description."
                : "Microphone access is off. You can still type your description."}
            </p>
          )}
        </div>


        {/* The 2-in-1 button waits out of sight until the description reaches the minimum length. */}
        <div
          className={
            "relative transition-[opacity,transform,visibility] duration-500 ease-out motion-reduce:transition-none " +
            (ready ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0")
          }
        >
          <SplitCtaButton
            onGenerate={generate}
            onAnalyze={ownNames}
            loading={working === "generate" ? "generate" : working === "own" ? "analyze" : false}
            lockOther
          />
          {/* Under the button, out of the layout flow so a message never moves the page. */}
          <div className="absolute left-1/2 top-full mt-3 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2">
            {unrelated ? <StatusLine tone="warning">{UNRELATED_MESSAGE}</StatusLine> : failed && <StatusLine tone="error">Something went wrong, try again</StatusLine>}
          </div>
        </div>
      </main>

      {/* FR-LAND-2 and FR-LAND-3 */}
      <footer className="text-center text-sm leading-5 text-[#95987D]">
        When it comes to your data, we understood the assignment. No training, no cookies, just pure privacy.{" "}
        <a href="/privacy" className="underline">
          Privacy
        </a>
      </footer>
    </div>
  );
}
