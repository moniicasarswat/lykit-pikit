import type { NameBrand } from "@/components/NameCard";

/**
 * The looks a business name can be dressed in: a pastel fill that is a light tint of the text colour, the text
 * colour, and a face for the name only. They are written as a brand designer would for a Pune bakery selling
 * healthy millet cakes. The first three were chosen for the three sample names; the rest are further looks in the
 * same spirit (warm, food friendly, never loud), each with a text colour that stays readable on its fill.
 * In the product a look would come with each generated name (FR-GEN); until then names without a chosen look get one
 * from this list by a fixed rule, so the same name always looks the same.
 */
const SOFT = "var(--font-brand-soft), sans-serif"; // Fredoka: rounded, friendly
const PLAY = "var(--font-brand-play), sans-serif"; // Grandstander: bouncy, hand drawn
const SIGN = "var(--font-brand-sign), serif"; // Rozha One: heritage signboard serif
const GEO = "var(--font-brand-geo), sans-serif"; // Outfit: clean, modern, geometric
const DISPLAY = "var(--font-brand-display), serif"; // DM Serif Display: editorial, a little witty
const FAT = "var(--font-brand-fat), sans-serif"; // Lilita One: chunky, sweet-shop
const BOOK = "var(--font-brand-book), serif"; // Libre Baskerville: classic, trusted

const WHEAT: NameBrand = { fill: "#FAEFDC", color: "#8A5A1F", fontFamily: SOFT, fontWeight: 600 };
const BERRY: NameBrand = { fill: "#FCE8EF", color: "#A8325C", fontFamily: PLAY, fontWeight: 700 };
const INDIGO: NameBrand = { fill: "#E6EAF9", color: "#34408A", fontFamily: SIGN, fontWeight: 400, letterSpacing: "0.01em" };
const TEAL: NameBrand = { fill: "#DDF1EF", color: "#1F6F6B", fontFamily: GEO, fontWeight: 600 };
const PLUM: NameBrand = { fill: "#EFE3F5", color: "#5B2A6E", fontFamily: DISPLAY, fontWeight: 400 };
const TERRACOTTA: NameBrand = { fill: "#FCE5D3", color: "#A8481A", fontFamily: FAT, fontWeight: 400, letterSpacing: "0.01em" };
const FOREST: NameBrand = { fill: "#DDF0E6", color: "#2F6B4F", fontFamily: BOOK, fontWeight: 700 };

/** Chosen by hand for the names the app shows as samples. */
const CHOSEN: Record<string, NameBrand> = {
  Milletly: WHEAT, // a friendly blend of "millet": soft and wholesome, in the colour of baked grain
  Crumbaya: BERRY, // a coined, playful word: bouncy, like jam and fruit cake
  "Bajra & Co": INDIGO, // rooted in a local grain, a shop signboard: heritage serif, block-print indigo
  Brightloom: TEAL, // a bright, woven word: clean and modern in a fresh teal
  "Crumb Theory": PLUM, // a witty, studious name: an editorial serif in plum
};

/** Used for the names nobody chose a look for (for example names typed into the shortlist). */
const POOL: NameBrand[] = [WHEAT, BERRY, INDIGO, TEAL, PLUM, TERRACOTTA, FOREST];

const BALOO = "var(--font-baloo), sans-serif"; // Baloo 2, the product's own face

const hashOf = (name: string) => {
  let sum = 0;
  for (const ch of name.trim().toLowerCase()) sum = (sum * 31 + ch.charCodeAt(0)) % 100003;
  return sum;
};

/**
 * The look of a name. A name the user added (origin "Yours") is always set in Baloo 2, in any colour from the list: the colour is picked
 * at random for the name but kept the same for it on every screen. A name the app generated is dressed for the name itself: the look chosen
 * for it if there is one, otherwise the face and colour that suit it from the list by a fixed rule (in the product the look comes with the name, FR-GEN).
 */
export function brandFor(name: string, origin: "Generated" | "Yours" = "Generated"): NameBrand {
  if (origin === "Yours") {
    const colours = POOL[hashOf(name) % POOL.length];
    return { fill: colours.fill, color: colours.color, fontFamily: BALOO, fontWeight: 700 };
  }
  const chosen = CHOSEN[name];
  if (chosen) return chosen;
  return POOL[hashOf(name) % POOL.length];
}
