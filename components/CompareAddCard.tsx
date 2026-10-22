"use client";

import { useState } from "react";

import { CtaButton } from "@/components/CtaButton";

/**
 * The last card on the Compare screen: a field to type a name you already have, and a button to go back and generate
 * more names (docs/01-user-flow.md section 9, C5: add my own name, go back to generating; section 8: the shortlist
 * holds up to 10 names). A typed name is added as "Yours". Duplicates are ignored (FR-HAVE-2). The field only needs
 * text; the full validation (length, characters, offensive meanings) is not built yet.
 * The "Ghost card" design, Figma node 408:90: a dashed placeholder with a plus, the field with an Add text button, and
 * Generate names under an "or". It stretches to the tallest card in its row and is never shorter than the card just before it.
 */
export function CompareAddCard({
  full,
  onAdd,
  onGenerate,
  generating = false,
  generateError = false,
  minHeight,
}: {
  /** The shortlist already has the most names it can hold, so adding is off. */
  full: boolean;
  /** Returns false when the name could not be added (empty, or already there). */
  onAdd: (name: string) => boolean;
  onGenerate?: () => void;
  /** Generate names is working (the names page is opening): the button shows the loading state. */
  generating?: boolean;
  /** Generating failed: a line under the button says so; pressing it again retries. */
  generateError?: boolean;
  /** The height of the card just before this one, so this card is never shorter than it. */
  minHeight?: number;
}) {
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const empty = value.trim() === "";

  const submit = () => {
    if (empty || full) return;
    if (onAdd(value.trim())) {
      setValue("");
      setNote("");
    } else {
      setNote("That name is already on the list.");
    }
  };

  return (
    <section
      aria-label="Add a name"
      style={{ minHeight }}
      className="flex flex-col items-center justify-center gap-4 self-stretch rounded-[22px] border-[1.5px] border-dashed border-[#BBC190] bg-[#F7F8F2] px-10 py-[22px]"
    >
      <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF1DA]">
        <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
          <path d="M9 3.5v11M3.5 9h11" stroke="#7F892E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex w-full flex-col gap-2"
      >
        <div className="flex items-center gap-2 rounded-[14px] border-[1.5px] border-[#BBC190] bg-white py-1.5 pl-4 pr-2.5 focus-within:border-[var(--namegame-accent)]">
          <label htmlFor="compare-add-name" className="sr-only">
            A name you already have
          </label>
          <input
            id="compare-add-name"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setNote("");
            }}
            disabled={full}
            placeholder={full ? "Your list is full" : "Add a name"}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-sm text-[#141A0A] outline-none placeholder:text-[#95987D] disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={full || empty}
            tabIndex={full || empty ? -1 : 0}
            className={
              (full || empty ? "invisible " : "") +
              "shrink-0 rounded px-2 py-1 text-sm font-medium leading-5 text-[var(--namegame-accent-dark)] outline-none transition-opacity hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--namegame-accent)] disabled:cursor-not-allowed"
            }
          >
            Add
          </button>
        </div>
        {note && (
          <span role="status" className="text-center text-xs leading-4 text-[#A8325C]">
            {note}
          </span>
        )}
      </form>
      <span className="-my-2 text-[13px] leading-4 text-[#95987D]">or</span>
      <CtaButton type="button" variant="primary" size="small" loading={generating} onClick={onGenerate}>
        Generate names
      </CtaButton>
      {generateError && (
        <p role="alert" className="-mt-1 text-center text-xs leading-4 text-[#B4432F]">
          Something went wrong, try again
        </p>
      )}
    </section>
  );
}
