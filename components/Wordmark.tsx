import Link from "next/link";

/** The product name as a link to the entry screen, the same on every screen. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={"inline-block font-[family-name:var(--font-baloo)] text-[22px] font-medium leading-[30px] text-[var(--namegame-accent)] " + className}>
      Lyk it? Pik it!
    </Link>
  );
}
