import { useSyncExternalStore } from "react";

/**
 * Why the last provider call failed, so one failure can be worded differently without the screens knowing. The screens show a fixed
 * "Something went wrong, try again" through StatusLine; when the free Gemini key's daily limit is the cause, StatusLine says so instead.
 */
export type FailureKind = "daily-limit" | "cap" | "other" | "off-topic";

export const GENERIC_FAILURE = "Something went wrong, try again";
export const DAILY_LIMIT_MESSAGE = "Today's free name-making limit is used up. It resets tomorrow, so please try again then.";
/** The app's own request cap (GEMINI_DAILY_CAP) is reached: Google was not asked, and the limit is ours to raise, not Google's. */
export const CAP_MESSAGE = "This app's own limit on name requests for today is reached. Try again tomorrow.";

/** A provider call that failed, with the reason. `withRetry` does not retry a daily limit or the app's cap: asking again cannot help. */
export class ProviderError extends Error {
  constructor(
    readonly kind: FailureKind,
    message: string,
    /** True when the server already tried the backup model: the screen's own retry would only repeat that. */
    readonly noRetry = false,
  ) {
    super(message);
  }
}

let current: FailureKind = "other";
const listeners = new Set<() => void>();

export function setFailureKind(kind: FailureKind) {
  if (kind === current) return;
  current = kind;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useFailureKind = (): FailureKind => useSyncExternalStore(subscribe, () => current, () => "other");
