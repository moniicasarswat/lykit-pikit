/** The small orange mark for something that failed (a domain check): an outlined triangle with an exclamation mark. */
export function FailedIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.7 2.6 1.7 11.5a1.5 1.5 0 0 0 1.3 2.2h10a1.5 1.5 0 0 0 1.3-2.2l-5-8.9a1.5 1.5 0 0 0-2.6 0Z"
        stroke="#E8870E"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M8 6.2v3.3" stroke="#E8870E" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11.5" r="0.9" fill="#E8870E" />
    </svg>
  );
}
