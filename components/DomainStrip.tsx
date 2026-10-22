export type DomainChipState = "idle" | "checking" | "available" | "taken";
export type DomainStripItem = { suffix: string; state: DomainChipState };

const CHIP: Record<DomainChipState, string> = {
  idle: "border-[#D1D5DB] bg-[#F3F4F6] text-[#A9B1BC]",
  checking: "border-[var(--namegame-accent)] bg-white text-[#141A0A] shadow-[inset_0_0_0_0.75px_var(--namegame-accent)]",
  available: "border-emerald-300 bg-emerald-50 text-emerald-700",
  taken: "border-[#D1D5DB] bg-[#F3F4F6] text-[#A9B1BC]",
};

/**
 * A row of domain endings that resolve one by one, from experiment E2 in Figma
 * (page `Entry screen v3`). The chips use the name card's colours: green for available,
 * grey for taken, an olive outline for the one being checked.
 */
export function DomainStrip({ items, className = "" }: { items: DomainStripItem[]; className?: string }) {
  const summary = items.every((i) => i.state === "idle")
    ? "Domain endings we will check"
    : items.map((i) => `${i.suffix} ${i.state}`).join(", ");
  return (
    <div className={"flex flex-wrap items-center justify-center gap-2 " + className} role="group" aria-label={summary}>
      <span className="text-sm leading-5 text-[#95987D]">Domains we&apos;ll check</span>
      {items.map((item) => (
        <span
          key={item.suffix}
          aria-hidden="true"
          className={
            "inline-flex h-[27px] items-center rounded-md border px-2.5 text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-300 motion-reduce:transition-none " +
            CHIP[item.state]
          }
        >
          {item.suffix}
        </span>
      ))}
    </div>
  );
}
