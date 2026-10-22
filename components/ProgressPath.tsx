type ProgressPathProps = {
  /** 1 while the box is empty, 2 once there is something to work with. */
  step: 1 | 2;
  className?: string;
};

const STEPS = ["Describe", "Review names", "Compare"];

/**
 * Three steps joined by a line that draws itself to the next step, from experiment E3 in Figma
 * (page `Entry screen v3`). The active dot pulses.
 */
export function ProgressPath({ step, className = "" }: ProgressPathProps) {
  return (
    <div className={"relative w-[480px] max-w-full " + className} role="img" aria-label={`Step ${step} of 3: ${STEPS[step - 1]}`}>
      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center">
        {/* track and the olive line that grows over it */}
        <span aria-hidden="true" className="absolute inset-x-[6px] top-1/2 h-[1.75px] -translate-y-1/2 bg-[#D1D5DB]" />
        <span
          aria-hidden="true"
          className="absolute left-[6px] top-1/2 h-[1.75px] -translate-y-1/2 bg-[var(--namegame-accent)] transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: step === 1 ? 0 : "calc(50% - 6px)" }}
        />
        {STEPS.map((label, i) => {
          const n = i + 1;
          const reached = n <= step;
          return (
            <span
              key={label}
              aria-hidden="true"
              className={"relative h-3 w-3 " + (i === 0 ? "justify-self-start" : i === 1 ? "justify-self-center" : "justify-self-end")}
            >
              {n === step && (
                <span className="namegame-dot-pulse absolute inset-0 rounded-full border-[1.75px] border-[var(--namegame-accent)] motion-reduce:hidden" />
              )}
              <span
                className={
                  "absolute inset-0 rounded-full border-[1.75px] transition-colors duration-500 " +
                  (reached ? "border-[var(--namegame-accent)] bg-[var(--namegame-accent)]" : "border-[#D1D5DB] bg-white")
                }
              />
            </span>
          );
        })}
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto_1fr] text-sm leading-5" aria-hidden="true">
        {STEPS.map((label, i) => (
          <span
            key={label}
            className={
              "transition-colors duration-500 " +
              (i === 0 ? "justify-self-start" : i === 1 ? "justify-self-center" : "justify-self-end") +
              (i + 1 === step ? " font-medium text-[#141A0A]" : i + 1 < step ? " text-[#141A0A]" : " text-[#95987D]")
            }
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
