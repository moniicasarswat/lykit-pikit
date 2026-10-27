import type { NameBrand } from "@/components/NameCard";
import { brandOf, colourOfName, type ColourId } from "@/lib/looks";
import type { NameRecord } from "@/lib/types";

/**
 * The look of a name (lib/looks.ts): Baloo 2 bold, in one of seven pastel colours. A batch's names get their colours when the batch is added
 * (SessionProvider stores each name's colour on its record and registers it here, also when the tab's session is restored), so a card, the shortlist and
 * Compare dress the same name the same way without the screens passing a look around. A name that was never registered (a typed-in name, the demo page)
 * gets the colour its letters give.
 */
const registered = new Map<string, NameBrand>();
export function registerLooks(records: readonly NameRecord[]) {
  for (const r of records) if (r.colour) registered.set(r.name.trim().toLowerCase(), brandOf(r.colour));
}

/** The sample names of the made-up mode keep the colours chosen for them in Figma (the demo page reads these). */
const SAMPLE_COLOURS: Record<string, ColourId> = {
  Milletly: "amber",
  Crumbaya: "pink",
  "Bajra & Co": "blue",
  Brightloom: "ocean",
  "Crumb Theory": "purple",
};

export function brandFor(name: string, origin: "Generated" | "Yours" = "Generated"): NameBrand {
  const designed = registered.get(name.trim().toLowerCase());
  if (designed) return designed;
  if (origin === "Generated" && SAMPLE_COLOURS[name]) return brandOf(SAMPLE_COLOURS[name]);
  return brandOf(colourOfName(name));
}
