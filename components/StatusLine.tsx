"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * True once `on` has been true for `ms` milliseconds, so a short wait shows no extra message and a longer one shows
 * a line of text (the loading plan in docs/progress.md, rule 6).
 */
export function useDelayedFlag(on: boolean, ms = 300) {
  const [flag, setFlag] = useState(false);
  useEffect(() => {
    if (!on) {
      setFlag(false);
      return;
    }
    const t = setTimeout(() => setFlag(true), ms);
    return () => clearTimeout(t);
  }, [on, ms]);
  return flag;
}

/**
 * One short line next to a button that is waiting. A `status` line says what is happening ("Reading your description");
 * an `error` line says what went wrong ("Something went wrong, try again"). Both are read out by screen readers.
 */
export function StatusLine({ tone = "status", children, className = "" }: { tone?: "status" | "error"; children: ReactNode; className?: string }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={"text-center text-sm leading-5 " + (tone === "error" ? "text-[#B4432F]" : "text-[#95987D]") + " " + className}
    >
      {children}
    </p>
  );
}
