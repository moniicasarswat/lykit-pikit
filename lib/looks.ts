import type { NameBrand } from "@/components/NameCard";

/**
 * How a business name is dressed on its card and wherever else it appears (docs/03-PRD-humanized.md FR-GEN-15, FR-CARD-6, FR-CARD-7, Appendix F, as
 * changed by the product owner on 2026-10-26): every name is set in Baloo 2 bold, on a pastel fill, in one colour of a fixed list of seven that skips the
 * app's olive green. Gemini no longer designs looks; the code picks the colour from the name's letters, so the same name always gets the same colour,
 * and the three names of one batch get three different colours. Every pair is a light tint with a darker text of the same hue (contrast at least 4.5:1).
 */
export const COLOURS = [
  { id: "amber", fill: "#FAEFDC", color: "#8A5A1F" },
  { id: "orange", fill: "#FCE5D3", color: "#A8481A" },
  { id: "red", fill: "#FCE4E1", color: "#B3261E" },
  { id: "pink", fill: "#FCE8EF", color: "#A8325C" },
  { id: "purple", fill: "#EFE3F5", color: "#5B2A6E" },
  { id: "blue", fill: "#E6EAF9", color: "#34408A" },
  { id: "ocean", fill: "#DCEFF5", color: "#176B87" },
] as const;

export type ColourId = (typeof COLOURS)[number]["id"];

const BALOO = "var(--font-baloo), sans-serif"; // Baloo 2, the product's own face

const indexOfName = (name: string) => {
  let sum = 0;
  for (const ch of name.trim().toLowerCase()) sum = (sum * 31 + ch.charCodeAt(0)) % 100003;
  return sum % COLOURS.length;
};

/** The colour a name gets by its letters alone (Appendix F.5): the same name always gets the same colour. */
export const colourOfName = (name: string): ColourId => COLOURS[indexOfName(name)].id;

/**
 * The colours for the names of one batch: each starts from its letters' colour, and when another name of the batch already has it the next free colour
 * is taken, so a batch never shows two names in the same colour (Appendix F.2). Returns the colour by lower-case name.
 */
export function assignColours(names: readonly string[]): Map<string, ColourId> {
  const out = new Map<string, ColourId>();
  const used = new Set<number>();
  for (const name of names) {
    let i = indexOfName(name);
    for (let step = 0; step < COLOURS.length && used.has(i); step++) i = (i + 1) % COLOURS.length;
    used.add(i);
    out.set(name.trim().toLowerCase(), COLOURS[i].id);
  }
  return out;
}

/** The look as the card draws it: the colour pair, in Baloo 2 bold. */
export function brandOf(id: ColourId): NameBrand {
  const c = COLOURS.find((x) => x.id === id) ?? COLOURS[0];
  return { fill: c.fill, color: c.color, fontFamily: BALOO, fontWeight: 700 };
}
