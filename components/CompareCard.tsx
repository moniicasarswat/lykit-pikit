import { DomainRow, Fact, Meter, MeterPlaceholder, PillPlaceholder, ValuePill, type DomainStatus, type Level, type NameLook } from "@/components/CompareParts";

export type CompareOrigin = "Generated" | "Yours";

export type CompareCardData = {
  name: string;
  /** The naming style tag (FR-CARD-1): Blend, Coined, Compound... */
  style: string;
  look: NameLook;
  /** "Yours" for a name the user typed in, "Generated" for one the app suggested (user flow, section 8). */
  origin: CompareOrigin;
  domains: { domain: string; status: DomainStatus }[];
  easyToSay: Level;
  fit: Level;
  memorable: Level;
  length: string;
  wordCommonality: string;
  /** The pointers are still being worked out: the card shows quiet placeholders in their place until they are ready. */
  scoring?: boolean;
};

/**
 * One name on the Compare screen, with every fact on it so nothing has to be opened: the name in its look, the three
 * domains, three meters, the length and the word commonality, and a Remove link.
 * Built from the Figma frame `Card Milletly` (node 400:2822). `highlighted` lifts the card (a longer shadow and a small rise) when the name
 * leads the selected standout, and `dimmed` lightens it when it does not.
 */
export function CompareCard({
  data,
  highlighted = false,
  dimmed = false,
  onRemove,
  onRetryDomains,
}: {
  data: CompareCardData;
  /** Runs this name's failed domain checks again (FR-CARD-4). */
  onRetryDomains?: () => void;
  highlighted?: boolean;
  /** Lightened when another name leads the selected standout. */
  dimmed?: boolean;
  onRemove?: () => void;
}) {
  const tagColor = data.origin === "Yours" ? "#34408A" : "#7F892E";
  return (
    <article
      aria-label={data.name}
      className={
        "relative overflow-hidden rounded-[22px] bg-white transition-[transform,box-shadow,opacity] duration-300 ease-out motion-reduce:transition-none " +
        (highlighted ? "-translate-y-1.5 shadow-[0_22px_32px_-12px_rgba(20,26,10,0.22)]" : "shadow-[0_10px_22px_-8px_rgba(20,26,10,0.1)]") +
        (dimmed ? " opacity-50" : "")
      }
    >
      <header className="flex items-start justify-between py-4 pb-3.5 pl-4 pr-3.5" style={{ backgroundColor: data.look.fill }}>
        <div className="flex flex-col gap-px">
          <h3 className="font-[family-name:var(--font-baloo)] text-[20px] font-bold leading-[32px]" style={{ color: data.look.color }}>
            {data.name}
          </h3>
          <span className="text-xs font-medium leading-[15px]" style={{ color: data.look.color }}>
            {data.style}
          </span>
        </div>
        <span className="flex items-center gap-1 py-2 text-xs font-medium leading-[15px]" style={{ color: tagColor }}>
          {data.origin}
          <span aria-hidden="true" className="block h-1 w-1 rounded-full" style={{ backgroundColor: tagColor }} />
        </span>
      </header>

      <div className="flex flex-col gap-3.5 px-4 pb-[18px] pt-3.5">
        {data.domains.length > 0 && (
          <>
            <ul aria-label="Domains" className="flex flex-col gap-1.5">
              {data.domains.map((d) => (
                <DomainRow key={d.domain} domain={d.domain} status={d.status} onRetry={onRetryDomains} />
              ))}
            </ul>
            <hr className="border-0 border-t border-[#E3E6D6]" />
          </>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-3">
          <Fact label="Easy to say">
            {data.scoring ? <MeterPlaceholder /> : <Meter level={data.easyToSay} label="Easy to say" />}
          </Fact>
          <Fact label="Fit to business">
            {data.scoring ? <MeterPlaceholder /> : <Meter level={data.fit} label="Fit to business" />}
          </Fact>
          <Fact label="Memorable">
            {data.scoring ? <MeterPlaceholder /> : <Meter level={data.memorable} label="Memorable" />}
          </Fact>
        </div>
        <div className="flex flex-wrap items-end gap-x-2 gap-y-3">
          <Fact label="Length">
            <span>{data.scoring ? <PillPlaceholder width={72} /> : <ValuePill tone="good">{data.length}</ValuePill>}</span>
          </Fact>
          <Fact label="Word commonality">
            <span>{data.scoring ? <PillPlaceholder width={64} /> : <ValuePill>{data.wordCommonality}</ValuePill>}</span>
          </Fact>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${data.name} from the shortlist`}
            className="ml-auto rounded text-xs font-medium leading-4 text-[#A8325C] outline-none hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A8325C]"
          >
            Remove
          </button>
        </div>
      </div>

    </article>
  );
}
