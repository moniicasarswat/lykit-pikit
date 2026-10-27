import { NextResponse } from "next/server";

import { listEndings, listSecondLevelEndings } from "@/lib/server/rdap";

/**
 * GET /api/endings: every domain ending the app can check (the ones with a registry lookup service), alphabetical, for the Extension menu's list, and the
 * real second-level endings (".co.uk") that may be typed in. Free: it reads the IANA bootstrap file and the public suffix list, which the server holds
 * for a day. Nothing here uses Gemini.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [endings, secondLevel] = await Promise.all([listEndings(), listSecondLevelEndings()]);
    return NextResponse.json({ endings, secondLevel }, { headers: { "cache-control": "public, max-age=86400" } });
  } catch {
    return NextResponse.json({ code: "failed", message: "The list of endings could not be read." }, { status: 502 });
  }
}
