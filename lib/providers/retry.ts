import { ProviderError } from "@/lib/providers/failure";

/**
 * Runs a provider call and, if it fails, once more after a short pause (docs/01-user-flow.md section 13: "retry once
 * automatically after a short backoff"; FR-GEN-14). A second failure is passed on to the screen, which shows its message.
 * A used-up daily limit or the app's own cap is not tried again: asking twice cannot help and would only be a second refused request. Nor is a failure
 * after the server already tried the backup model (ProviderError.noRetry).
 */
export async function withRetry<T>(call: () => Promise<T>, pauseMs = 600): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (error instanceof ProviderError && (error.kind !== "other" || error.noRetry)) throw error;
    await new Promise((resolve) => setTimeout(resolve, pauseMs));
    return call();
  }
}
