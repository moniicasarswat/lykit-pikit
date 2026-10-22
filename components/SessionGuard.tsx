"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useSession } from "@/lib/session/SessionProvider";

/**
 * Wraps a screen that needs a session (FR-NAV-2). It waits until the session has been read from the tab; with none it
 * sends the visitor to the entry screen with a note ("Start a new search to continue"), so a pasted link to /compare
 * in a new tab lands on the start.
 */
export function SessionGuard({ children }: { children: ReactNode }) {
  const { ready, session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && !session) router.replace("/?note=start");
  }, [ready, session, router]);

  if (!ready || !session) return null;
  return <>{children}</>;
}
