/**
 * Runs a provider call and, if it fails, once more after a short pause (docs/01-user-flow.md section 13: "retry once
 * automatically after a short backoff"; FR-GEN-14). A second failure is passed on to the screen, which shows its message.
 */
export async function withRetry<T>(call: () => Promise<T>, pauseMs = 600): Promise<T> {
  try {
    return await call();
  } catch {
    await new Promise((resolve) => setTimeout(resolve, pauseMs));
    return call();
  }
}
