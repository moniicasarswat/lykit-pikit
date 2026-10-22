"use client";

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

type FilterChipProps = {
  /** The category, for example "Naming style". Shown small and muted. */
  label: string;
  /** The chosen value, for example "Evocative". */
  value: string;
  onRemove?: () => void;
};

/**
 * An applied filter: a white chip with a light-olive edge, the category in small muted text, the
 * value beside it and a remove button. From the Figma component `Filter chip`
 * (file PA-pro-Project-1). Removing a filter only changes later batches (FR-STY-2).
 */
export function FilterChip({ label, value, onRemove }: FilterChipProps) {
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-[10px] border border-[#BBC190] bg-white pl-2.5 pr-2">
      <span className="text-xs leading-4 text-[#95987D]">{label}</span>
      <span className="text-xs font-medium leading-4 text-[#3F4636]">{value}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} ${value}`}
        className="flex h-4 w-4 items-center justify-center rounded text-[#95987D] transition-colors hover:text-[#3F4636] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--namegame-accent)]"
      >
        <CloseIcon className="h-3 w-3" />
      </button>
    </span>
  );
}

/** The dashed "Add filter" chip that sits after the applied filters. */
export function AddFilterChip({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#BBC190] py-2 pl-3 pr-3.5 text-sm font-medium leading-[17px] text-[var(--namegame-accent-dark)] transition-colors hover:bg-[rgba(143,154,52,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)]"
    >
      <PlusIcon className="h-3.5 w-3.5" />
      Add filter
    </button>
  );
}
