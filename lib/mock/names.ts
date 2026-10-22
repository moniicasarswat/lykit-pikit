import type { NameStyle } from "@/components/NameCard";
import { BATCH_SIZE, nameId, type NameRecord } from "@/lib/types";

/**
 * MADE-UP names. Real names come from generation (FR-GEN), which is not built; the description, filters, notes and
 * answers do not change them. Batches 1 to 4 are the sample names from the Figma frames; later batches are put
 * together from word lists, so a session can run to its 15-batch cap (FR-SESS-1).
 */

type Row = [string, NameStyle, [string, string, string]];

const CURATED: Row[][] = [
  [
    ["Milletly", "Blend", ["Short and easy to say", "Feels warm and handmade", "Stands out locally"]],
    ["Crumbaya", "Coined", ["Playful, catchy sound", "Hints at crumb and joy", "Stands out in Pune"]],
    ["Bajra & Co", "Compound", ["Rooted in a local grain", "Familiar to Pune shoppers", "Fits on a signboard"]],
  ],
  [
    ["Ovenly", "Blend", ["Easy to spell and say", "Warm, fresh-baked feeling", "Short for a signboard"]],
    ["Khamira", "Regional", ["Rooted in the craft of baking", "Familiar to Hindi speakers", "Rich, memorable sound"]],
    ["Rise & Roll", "Compound", ["Says what you do", "Friendly and playful", "Easy to remember"]],
  ],
  [
    ["Golden Crumb", "Descriptive", ["Plain and clear", "Suggests a warm crust", "Works for a shop front"]],
    ["Tandoora", "Coined", ["Invented, so it is yours", "Hints at fire and flavour", "Fun to say out loud"]],
    ["Hearth & Hand", "Evocative", ["Feels homemade", "Calm, trustworthy tone", "Stands out in Pune"]],
  ],
  [
    ["Mithaas", "Regional", ["Means sweetness", "Loved by local shoppers", "Short and warm"]],
    ["Doughmain", "Twisted", ["A playful twist on a word", "Hints at dough", "Sticks in the mind"]],
    ["Bakeroot", "Blend", ["Joins bake and root", "Feels natural and local", "Easy to type"]],
  ],
];

const FIRST = ["Wheat", "Oven", "Spice", "Honey", "Saffron", "Jaggery", "Ghee", "Crumb", "Basil", "Cardamom", "Clay", "Tawa", "Roti", "Millet", "Rye", "Cocoa", "Fennel", "Almond"];
const SECOND = ["ly", "ora", "ify", "craft", "house", "nest", "bloom", "wala", "ery", "hub", "bites", "tales", "ful", "mate"];
const STYLES: NameStyle[] = ["Blend", "Coined", "Compound", "Evocative", "Descriptive", "Twisted", "Regional"];
const REASONS: [string, string, string][] = [
  ["Easy to say and spell", "A warm, food-friendly sound", "Short enough for a signboard"],
  ["Memorable and a little playful", "Hints at fresh baking", "Stands out from other bakeries"],
  ["Clear about what you sell", "Friendly, not fussy", "Works in speech and print"],
  ["Rooted in local taste", "Feels handmade and honest", "Easy to remember after one hearing"],
];

/** The three names of batch n (1 to 15), the same every time for the same n. */
export function mockBatch(n: number): NameRecord[] {
  const curated = CURATED[n - 1];
  if (curated) return curated.map(([name, style, reasons]) => ({ id: nameId(name), name, style, origin: "Generated", reasons }));
  const taken = new Set(CURATED.flat().map((r) => nameId(r[0])));
  const out: NameRecord[] = [];
  let k = 0;
  while (out.length < BATCH_SIZE) {
    const i = n * 7 + out.length * 5 + k;
    const name = FIRST[(i * 7) % FIRST.length] + SECOND[(i * 5 + n) % SECOND.length];
    k++;
    // names from earlier generated batches are skipped too, so a name is never shown twice in one session
    if (taken.has(nameId(name)) || out.some((r) => r.id === nameId(name)) || earlier(n).has(nameId(name))) continue;
    out.push({
      id: nameId(name),
      name,
      style: STYLES[(n * 3 + out.length) % STYLES.length],
      origin: "Generated",
      reasons: REASONS[(n + out.length) % REASONS.length],
    });
  }
  return out;
}

/** The ids of the names in the generated batches before n (5 up to n - 1), worked out the same way. */
function earlier(n: number): Set<string> {
  const ids = new Set<string>();
  for (let b = 5; b < n; b++) mockBatch(b).forEach((r) => ids.add(r.id));
  return ids;
}
