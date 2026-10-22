import type { CompareCardData } from "@/components/CompareCard";
import { toCompareCard } from "@/lib/adapters";
import { nameId, type NameRecord } from "@/lib/types";

/**
 * Six ready-made Compare cards for the demo page (/demo): the sample names from the Figma frames, built the same way
 * the Compare screen builds a card from the session. Crumbaya is marked "Yours" to show that tag.
 */
const record = (name: string, style: NameRecord["style"], origin: NameRecord["origin"] = "Generated"): NameRecord => ({
  id: nameId(name),
  name,
  style,
  origin,
});

export const SAMPLE_COMPARE: CompareCardData[] = [
  record("Milletly", "Blend"),
  record("Crumbaya", "Coined", "Yours"),
  record("Bajra & Co", "Compound"),
  record("Brightloom", "Compound"),
  record("Tandoora", "Coined"),
  record("Hearth & Hand", "Evocative"),
].map((r) => toCompareCard(r));
