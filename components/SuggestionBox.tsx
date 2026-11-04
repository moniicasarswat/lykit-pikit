"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { CtaButton } from "@/components/CtaButton";
import { MicButton } from "@/components/MicButton";
import { notchedBoxPath, useElementSize } from "@/components/notchedBox";
import { useVoiceInput } from "@/components/useVoiceInput";
import { VoiceMeter } from "@/components/VoiceMeter";

const NOTE_MAX = 200; // FR-NOTE-3
export const EXPANDED_HEIGHT = 112;
export const COLLAPSED_HEIGHT = 68;

const HEIGHT_MS = 260;
const LINE_HEIGHT = 24; // the text is 16px on a 24px line
const MAX_LINES = 3; // the box grows to show this many lines in full; after that the text scrolls

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Eases a number toward `target` (ease-out cubic). Jumps straight there when motion is reduced. */
function useTween(target: number, ms: number): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (current.current === target) return;
    if (prefersReducedMotion()) {
      current.current = target;
      setValue(target);
      return;
    }
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      current.current = from + (target - from) * (1 - Math.pow(1 - p, 3));
      setValue(current.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

/** The return key, drawn as a small arrow that goes down and turns left: Enter adds the suggestion. */
function EnterKeyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="ml-2 h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M13 3v5.5a1.5 1.5 0 0 1-1.5 1.5H3m0 0 3-3m-3 3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const hasTextNow = (t: string) => t.trim().length > 0;

type SuggestionBoxProps = {
  /** "Add suggestion": saves the text as a note and asks for a new batch. */
  onSubmit?: (text: string) => "added";
  /** A batch is being made: the button shows the loading state and does nothing. */
  busy?: boolean;
};

/**
 * The note box under a batch, from the Figma frame `Suggestion box`: a white card with an italic
 * placeholder and the "Add suggestion" button at the bottom right. Like the entry screen's box it
 * has a mic docked in a notch at the bottom left, with the same voice input (what is said appears in
 * the box as it is spoken) and the voice meter while listening, but not the "Your browser processes voice input" note. The "Add suggestion" button fades in once
 * something is typed or spoken. (The two note buttons from FR-NOTE-1 were removed at the product owner's request.)
 */
export function SuggestionBox({ onSubmit, busy = false }: SuggestionBoxProps) {
  const [text, setText] = useState("");
  const submit = () => {
    if (busy || !hasTextNow(text)) return;
    if (onSubmit?.(text.trim()) === "added") setText("");
  };
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const hasText = text.trim().length > 0;
  const { listening, denied, unavailable, toggle, getLevel } = useVoiceInput({ text, setText, maxLength: NOTE_MAX });
  const [boxRef, size] = useElementSize<HTMLDivElement>();
  // The mic always shows, even where the browser has no speech recognition; tapping it there says so.
  const showMic = true;
  // Collapsed (one line) until the box is hovered, tapped or focused. It stays open while listening or
  // while there is text, so nothing closes under the user.
  const expanded = hovered || focused || listening || hasText;
  // The height eases between the two sizes. The inside switches to the open layout at once when opening, and back to
  // the one-line layout only when the box has finished closing, so the content never jumps mid-way.
  const [lines, setLines] = useState(1);
  const height = useTween(expanded ? EXPANDED_HEIGHT + (lines - 1) * LINE_HEIGHT : COLLAPSED_HEIGHT, HEIGHT_MS);
  const [openLayout, setOpenLayout] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // While the mic is listening, the box follows the words as they are spoken: it scrolls to the newest text.
  useLayoutEffect(() => {
    const t = textareaRef.current;
    if (listening && t) t.scrollTop = t.scrollHeight;
  }, [text, listening]);
  // The field grows with what is typed, up to three full lines, and the box grows with it (no scrolling until then).
  useLayoutEffect(() => {
    const t = textareaRef.current;
    if (!t) return;
    if (!openLayout) {
      t.style.height = "";
      setLines(1);
      return;
    }
    t.style.height = "auto";
    const n = Math.min(MAX_LINES, Math.max(1, Math.round(t.scrollHeight / LINE_HEIGHT)));
    t.style.height = `${n * LINE_HEIGHT}px`;
    setLines(n);
  }, [text, openLayout, size.w]);
  useEffect(() => {
    if (expanded) {
      setOpenLayout(true);
      return;
    }
    const id = setTimeout(() => setOpenLayout(false), prefersReducedMotion() ? 0 : HEIGHT_MS);
    return () => clearTimeout(id);
  }, [expanded]);
  // The page's floating button keeps its distance from the top of the box by reading this (set every frame, no re-render).
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--note-box-height", `${height}px`);
  }, [height]);
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty("--note-box-height");
    },
    [],
  );
  const notch = showMic && size.w > 0 ? notchedBoxPath(size.w, height) : undefined;

  return (
    // Only the visible box (and the mic) take the pointer; the empty part of the 112px frame above a closed box does not, so
    // coming near a closed box does not open it. A floating field: it stays 44px above the bottom of the window, centred, and scrolls with nothing.
    // The wrapper keeps the full height whether the box is open or not; the box is fixed to its bottom
    // edge and grows upward into the space above.
    <div
      className="pointer-events-none fixed bottom-11 left-1/2 z-20 h-[112px] w-[calc(100%-2rem)] max-w-[702px] -translate-x-1/2"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* The shadow is a filter on the wrapper so it follows the notch. */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0" style={{ filter: "drop-shadow(0 1px 4px rgba(20,26,10,0.035))" }}>
        <div
          ref={boxRef}
          className={
            "relative flex rounded-2xl bg-white " +
            (openLayout
              ? "flex-wrap items-center justify-end gap-x-3 gap-y-4 pb-4 pl-[66px] pr-6 pt-5"
              : "flex-nowrap items-center gap-3 pb-4 pl-[66px] pr-6 pt-4")
          }
          style={{ clipPath: notch, height }}
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            // Only the text field counts as "tapped": the mic button keeps focus after it is tapped, and that must not hold the box open.
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            // Enter adds the suggestion (Shift + Enter would start a new line); not while an input method is composing text.
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            maxLength={NOTE_MAX}
            rows={1}
            aria-label="Spill what you're looking for so the names are actually fire"
            placeholder={listening ? "Listening…" : "Spill what you're looking for so the names are actually fire"}
            className={
              "namegame-scroll resize-none overflow-y-auto bg-transparent text-base leading-6 text-[#3F4636] outline-none placeholder:italic placeholder:text-[#B3B6A3] " +
              (openLayout ? "w-full" : "min-w-0 flex-1")
            }
          />
          {/* Spacer: keeps the button on its own row, as before. */}
          {showMic && <div className={"h-8 min-w-0 flex-1 " + (openLayout ? "block" : "hidden")} />}
          {/* The voice meter while listening, along the bottom beside the mic, as in the entry screen's description box: it starts 72px from the left (past the mic) and stops before the button when there is one. */}
          {listening && (
            <div className={"absolute bottom-1 left-[72px] flex h-8 items-center " + (hasText ? "right-[210px]" : "right-6")}>
              <VoiceMeter className="w-full" getLevel={getLevel} />
            </div>
          )}
          {/* Invisible (but still in the layout of the open box, so nothing shifts) until something is typed or spoken. */}
          <div
            className={
              "transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none " +
              // In the one-line (closed) layout it takes no room, so the placeholder can use the whole row; it only keeps its place in the open layout.
              (openLayout ? "" : "hidden ") +
              (hasText ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0")
            }
          >
            <CtaButton variant="secondary" size="small" loading={busy} onClick={submit} tabIndex={hasText ? 0 : -1}>
              Add suggestion
              <EnterKeyIcon />
            </CtaButton>
          </div>
        </div>
      </div>

      {showMic && (
        // Centred on the notch, 4px past the bottom-left corner, open or closed.
        <div className="pointer-events-auto absolute -bottom-1 -left-1">
          <MicButton listening={listening} softShadow onClick={toggle} />
        </div>
      )}

      {/* Out of the layout flow (absolute) so showing and hiding it never moves the page. */}
      {(denied || unavailable) && (
        <p role="status" className="absolute left-0 right-0 top-full mt-3 text-center text-sm leading-5 text-[#95987D]">
          {unavailable
            ? "Voice input isn't available in this browser. You can still type your note."
            : "Microphone access is off. You can still type your note."}
        </p>
      )}
    </div>
  );
}
