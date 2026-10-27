"use client";

import { useEffect, useState, type ReactNode } from "react";

import { CAP_MESSAGE, DAILY_LIMIT_MESSAGE, GENERIC_FAILURE, useFailureKind } from "@/lib/providers/failure";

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
 * One short line next to a button. A `status` line says what is happening;
 * an `error` line says what went wrong ("Something went wrong, try again"); a `warning` line (orange) asks for something else ("Tell us about your business..."). Both are read out by screen readers.
 */
export function StatusLine({ tone = "status", children, className = "" }: { tone?: "status" | "error" | "warning"; children: ReactNode; className?: string }) {
  // The usual failure line says something different only when the free Gemini key's daily limit, or the app's own cap, is the cause (lib/providers/failure.ts).
  const failure = useFailureKind();
  if (tone === "error" && children === GENERIC_FAILURE) {
    if (failure === "daily-limit") children = DAILY_LIMIT_MESSAGE;
    else if (failure === "cap") children = CAP_MESSAGE;
  }
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={"text-center text-sm leading-5 " + (tone === "error" ? "text-[#B4432F]" : tone === "warning" ? "text-[#E8870E]" : "text-[#95987D]") + " " + className}
    >
      {children}
    </p>
  );
}
