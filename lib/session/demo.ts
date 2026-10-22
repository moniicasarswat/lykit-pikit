import { mockBatch } from "@/lib/mock/names";
import { newSession, type Session } from "@/lib/session/session";
import type { NameRecord } from "@/lib/types";

/**
 * A ready-made session for the design review pages (/questions), which draw the suggestions screen under a question
 * overlay without anyone having started a search. It is never stored.
 */
export function demoSession(): Session {
  const batch = mockBatch(1);
  const brightloom: NameRecord = { id: "brightloom", name: "Brightloom", style: "Compound", origin: "Generated" };
  const crumbTheory: NameRecord = { id: "crumb theory", name: "Crumb Theory", style: "Your name", origin: "Yours" };
  const s = newSession("generate", "A neighbourhood bakery in Pune selling healthy millet cakes.");
  const all = [...batch, brightloom, crumbTheory];
  return {
    ...s,
    names: Object.fromEntries(all.map((r) => [r.id, r])),
    batches: [batch.map((r) => r.id)],
    view: 1,
    shortlist: ["brightloom", "milletly", "bajra & co", "crumb theory"],
  };
}
