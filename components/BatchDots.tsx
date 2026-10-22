/**
 * Status dots for the batches of a session (FR-SESS-1: a session is capped at 15 batches), like the dots of a
 * carousel: the batch you are on is a short olive bar (12 x 4px; the dots are 4px), the batches you have already seen are olive dots, and the
 * batches still to come are hollow dots. Status only: it is not a control (earlier batches cannot be opened yet).
 */
export function BatchDots({ current, total }: { current: number; total: number }) {
  return (
    <div role="img" aria-label={`Batch ${current} of ${total}`} className="flex items-center justify-center gap-1">
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const isCurrent = n === current;
        const seen = n < current;
        return (
          <span
            key={n}
            aria-hidden="true"
            className={
              "block h-1 rounded-full transition-[width,background-color] duration-300 " +
              (isCurrent
                ? "w-3 bg-[var(--namegame-accent)]"
                : seen
                  ? "w-1 bg-[var(--namegame-accent)] opacity-30"
                  : "w-1 bg-[#DDE1C6]")
            }
          />
        );
      })}
    </div>
  );
}
