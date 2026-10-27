"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { QuestionCta } from "@/components/QuestionCta";
import { QuestionFrame } from "@/components/QuestionFrame";

/**
 * Question B1 (was screen 2) of the question gate (PRD Appendix A, "Where will your business play?"), in the version the
 * product owner picked: direction F "Chat quick replies" from the Figma section "question2" (frames 177:292, 177:316
 * and 177:346).
 *
 * The question is a chat bubble and the answers are quick-reply pills. A pick becomes the visitor's own bubble
 * (tap it to change the answer) and a follow-up bubble answers back: for "Across my country" it asks which country,
 * with the visitor's country pre-selected as a suggestion (FR-Q-6); for "Worldwide" it says no country is needed.
 * There is no "Not sure" and no skip, so Continue stays off until a reply is picked (FR-Q-3). There is no state, region
 * or city picker (decision of 2026-10-18).
 */

export type ScopeAnswer = { scope: "country"; country: string } | { scope: "world" } | null;

/** The visitor's country, pre-selected as a suggestion only. Detection comes later; India for now. */
const SUGGESTED = "IN";
const COUNTRIES: { code: string; name: string }[] = [
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SG", name: "Singapore" },
  { code: "AU", name: "Australia" },
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
];

// ---- icons (from the Figma frames: 28px box, 2px round strokes, with a faint 20% fill like the other question icons)
function ScopeIcon({ name, color, size = 19 }: { name: "flag" | "globe"; color: string; size?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 28 28" width={size} height={size} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      {name === "flag" ? (
        <>
          <path d="M6 26V3" />
          <path d="M6 4.5C10 2 13 7 17 4.5C19.5 3 22 3.5 22 3.5V15C22 15 19.5 14.5 17 16C13 18.5 10 13.5 6 16" fill={color} fillOpacity={0.2} />
        </>
      ) : (
        <>
          <circle cx="14" cy="14" r="12" fill={color} fillOpacity={0.2} />
          <path d="M2 14H26" />
          <path d="M14 2C18 6 18 22 14 26C10 22 10 6 14 2Z" />
        </>
      )}
    </svg>
  );
}

/** Windows does not draw flag emoji, so each country in the list gets a small drawn flag (24 x 16). Countries without one fall back to a code badge. */
const UNION_JACK = (
  <>
    <rect width="24" height="16" fill="#012169" />
    <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
    <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.1" />
    <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5.2" />
    <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
  </>
);

function FlagArt({ code }: { code: string }) {
  switch (code) {
    case "IN":
      return (
        <>
          <rect width="24" height="5.34" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#138808" />
          <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.7" />
        </>
      );
    case "US":
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} y={(i * 2 * 16) / 13} width="24" height={16 / 13} fill="#B22234" />
          ))}
          <rect width="10.4" height="8.6" fill="#3C3B6E" />
          {[0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => <circle key={r + "-" + c} cx={1.7 + c * 2.4} cy={1.6 + r * 2.5} r="0.5" fill="#FFFFFF" />))}
        </>
      );
    case "GB":
      return UNION_JACK;
    case "AE":
      return (
        <>
          <rect width="24" height="5.34" fill="#00732F" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#000000" />
          <rect width="6.4" height="16" fill="#FF0000" />
        </>
      );
    case "SG":
      return (
        <>
          <rect width="24" height="8" fill="#EF3340" />
          <rect y="8" width="24" height="8" fill="#FFFFFF" />
          <circle cx="5.2" cy="4" r="2.6" fill="#FFFFFF" />
          <circle cx="6.4" cy="4" r="2.4" fill="#EF3340" />
          {[
            [9.2, 2.4],
            [10.9, 3.7],
            [10.3, 5.7],
            [8.1, 5.7],
            [7.5, 3.7],
          ].map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r="0.55" fill="#FFFFFF" />
          ))}
        </>
      );
    case "AU":
      return (
        <>
          <rect width="24" height="16" fill="#012169" />
          <g transform="scale(0.5)">{UNION_JACK}</g>
          <circle cx="6" cy="12" r="1.3" fill="#FFFFFF" />
          {[
            [17, 3],
            [14.6, 7],
            [19.4, 6.4],
            [17, 12.4],
            [21, 10],
          ].map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r="0.75" fill="#FFFFFF" />
          ))}
        </>
      );
    case "CA":
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="6" height="16" fill="#D52B1E" />
          <rect x="18" width="6" height="16" fill="#D52B1E" />
          <path d="M12 2.6L13.3 5.2L15.5 4.6L14.7 7.6L16.2 8.2L12.7 11L12.7 13.2L11.3 13.2L11.3 11L7.8 8.2L9.3 7.6L8.5 4.6L10.7 5.2Z" fill="#D52B1E" />
        </>
      );
    case "DE":
      return (
        <>
          <rect width="24" height="5.34" fill="#000000" />
          <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
          <rect y="10.66" width="24" height="5.34" fill="#FFCE00" />
        </>
      );
    default:
      return null;
  }
}

const DRAWN_FLAGS = new Set(["IN", "US", "GB", "AE", "SG", "AU", "CA", "DE"]);

function CountryFlag({ code }: { code: string }) {
  if (DRAWN_FLAGS.has(code)) {
    return (
      <svg aria-hidden viewBox="0 0 24 16" width={24} height={16} className="shrink-0 rounded-[3px] shadow-[0_0_0_0.5px_rgba(20,26,10,0.18)]">
        <FlagArt code={code} />
      </svg>
    );
  }
  return (
    <span aria-hidden className="flex h-4 w-6 shrink-0 items-center justify-center rounded-[3px] bg-[#E4E7CA] font-[family-name:var(--font-inter)] text-[9px] font-medium text-[#6B7425]">
      {code}
    </span>
  );
}

function Chevron({ up }: { up: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5 shrink-0 text-[var(--namegame-accent-dark)]">
      <path d={up ? "M3 8.75l4-4 4 4" : "M3 5.25l4 4 4-4"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CountrySelect({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: Event) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", down);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("mousedown", down);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const current = COUNTRIES.find((c) => c.code === value) ?? COUNTRIES[0];
  return (
    <div ref={box} className="relative w-[min(380px,calc(100vw-140px))]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country: ${current.name}. Change it`}
        className="flex h-12 w-full items-center gap-[10px] rounded-[14px] border-[1.5px] border-[#BBC190] bg-white pl-4 pr-[14px] text-left shadow-[0_3px_10px_rgba(41,51,20,0.06)] transition-colors hover:bg-[#F9FAF4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
      >
        <CountryFlag code={current.code} />
        <span className="font-[family-name:var(--font-inter)] text-base font-medium text-[#1F2A12]">{current.name}</span>
        <span className="min-w-1 flex-1" />
        {current.code === SUGGESTED ? (
          <span className="rounded-full bg-[#E4E7CA] px-[9px] py-[3px] font-[family-name:var(--font-inter)] text-[11px] font-medium text-[#6B7425]">Suggested for you</span>
        ) : null}
        <Chevron up={open} />
      </button>
      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-[14px] border border-[#BBC190] bg-white py-1.5 pr-1.5 shadow-[0_14px_30px_-10px_rgba(20,26,10,0.35)]">
          <ul role="listbox" aria-label="Countries" className="namegame-scroll max-h-[220px] overflow-y-auto px-1.5">
            {COUNTRIES.map((c) => (
              <li key={c.code} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={c.code === value}
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                  className={
                    "flex h-10 w-full items-center gap-[10px] rounded-[10px] px-3 text-left font-[family-name:var(--font-inter)] text-[15px] text-[#1F2A12] transition-colors hover:bg-[#F1F3E6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--namegame-accent)] " +
                    (c.code === value ? "bg-[#F1F3E6] font-medium" : "")
                  }
                >
                  <CountryFlag code={c.code} />
                  <span>{c.name}</span>
                  <span className="min-w-1 flex-1" />
                  {c.code === SUGGESTED ? <span className="text-[11px] font-medium text-[#6B7425]">Suggested for you</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function BotMessage({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <div className="namegame-bubble-in flex w-full items-end gap-3" style={{ animationDelay: `${delay}ms` }}>
      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--namegame-accent)] font-[family-name:var(--font-baloo)] text-xl font-bold text-white">
        L
      </span>
      <div className="min-w-0 rounded-tl-[24px] rounded-tr-[24px] rounded-br-[24px] rounded-bl-[6px] bg-white px-[22px] py-4 shadow-[0_4px_14px_rgba(41,51,20,0.08)]">{children}</div>
    </div>
  );
}

function Reply({ icon, label, onTap }: { icon: "flag" | "globe"; label: string; onTap: () => void }) {
  return (
    <button
      type="button"
      onClick={onTap}
      className="flex items-center gap-2 rounded-full border-[1.5px] border-[var(--namegame-accent)] bg-white py-3 pl-4 pr-[22px] shadow-[0_3px_10px_rgba(41,51,20,0.08)] transition-[background-color,transform,box-shadow] duration-300 hover:bg-[#F4F6EC] hover:shadow-[0_6px_14px_rgba(41,51,20,0.12)] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
    >
      <ScopeIcon name={icon} color={icon === "flag" ? "#C07A2A" : "#2F8F8A"} />
      <span className="font-[family-name:var(--font-baloo)] text-xl font-medium leading-[normal] text-[#7F892E]">{label}</span>
    </button>
  );
}

export function QuestionScope({
  initialAnswer = null,
  onContinue,
  onMore,
}: {
  /** Starts with nothing picked, as in the product. */
  initialAnswer?: ScopeAnswer;
  onContinue?: (answer: ScopeAnswer) => void;
  /** "Ask more questions please!": not wired to anything yet. */
  onMore?: (answer: ScopeAnswer) => void;
}) {
  const [answer, setAnswer] = useState<ScopeAnswer>(initialAnswer);

  const pickCountry = () => setAnswer({ scope: "country", country: SUGGESTED });
  const pickWorld = () => setAnswer({ scope: "world" });
  const done = answer !== null;

  return (
    <QuestionFrame labelledBy="question-heading">
      <div className="flex min-h-full flex-col items-center justify-center gap-[18px] px-4 py-8">
        <div className="relative z-10 flex w-full max-w-[640px] flex-col" style={{ gap: 26, minHeight: 284 }}>
          <BotMessage>
            <h1 id="question-heading" className="font-[family-name:var(--font-inter)] text-base font-normal text-[#1F2A12]">
              Where will your business play?
            </h1>
          </BotMessage>

          {!answer ? (
            <>
              {/* Plain info text, not a chat message: no avatar and no bubble, centred in the chat column. */}
              <p className="namegame-bubble-in -mt-1 text-center font-[family-name:var(--font-inter)] text-[15px] font-normal text-[#95987D]" style={{ animationDelay: "120ms" }}>
                Tap a reply. It decides how local your names feel.
              </p>
              {/* The replies are the visitor's side of the chat, so they sit all the way to the right, like the picked bubble, drawn at 0.75x (zoom, so the space they take shrinks too). */}
              <div className="namegame-bubble-in flex flex-wrap justify-end gap-3" style={{ animationDelay: "240ms", zoom: 0.75 }}>
                <Reply icon="flag" label="Across my country" onTap={pickCountry} />
                <Reply icon="globe" label="Worldwide" onTap={pickWorld} />
              </div>
            </>
          ) : (
            <>
              <div className="namegame-bubble-in flex w-full justify-end">
                <button
                  type="button"
                  onClick={() => setAnswer(null)}
                  aria-label={`${answer.scope === "country" ? "Across my country" : "Worldwide"}. Tap to change your answer`}
                  className="flex items-center gap-[10px] rounded-tl-[24px] rounded-tr-[24px] rounded-bl-[24px] rounded-br-[6px] bg-[var(--namegame-accent)] py-3 pl-5 pr-6 shadow-[0_4px_12px_rgba(41,51,20,0.2)] transition-[background-color,transform] duration-300 hover:bg-[var(--namegame-accent-dark)] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--namegame-accent)]"
                >
                  <ScopeIcon name={answer.scope === "country" ? "flag" : "globe"} color="#FFFFFF" size={22} />
                  <span className="font-[family-name:var(--font-baloo)] text-[22px] font-medium leading-[normal] text-white">
                    {answer.scope === "country" ? "Across my country" : "Worldwide"}
                  </span>
                </button>
              </div>
              {answer.scope === "country" ? (
                <BotMessage delay={180}>
                  <div className="flex flex-col gap-3">
                    <p className="font-[family-name:var(--font-inter)] text-base font-normal text-[#1F2A12]">Nice. Which country? My guess is India.</p>
                    <CountrySelect value={answer.country} onChange={(code) => setAnswer({ scope: "country", country: code })} />
                  </div>
                </BotMessage>
              ) : (
                <BotMessage delay={180}>
                  <p className="max-w-[420px] font-[family-name:var(--font-inter)] text-base font-normal text-[#1F2A12]">
                    Got it. Your names will stay global, in English, so they work anywhere.
                  </p>
                </BotMessage>
              )}
            </>
          )}
        </div>

        <div style={{ marginTop: 46 }}>
          {done ? (
            <QuestionCta onContinue={() => onContinue?.(answer)} onMore={() => onMore?.(answer)} />
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center justify-center rounded-[20px] bg-[#CDD3A0] px-12 py-3 font-[family-name:var(--font-baloo)] text-lg font-bold leading-[normal] text-white"
            >
              Pick one to continue
            </button>
          )}
        </div>
      </div>
    </QuestionFrame>
  );
}
