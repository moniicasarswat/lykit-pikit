import { NextResponse } from "next/server";

import { checkDomains } from "@/lib/server/rdap";

/**
 * POST /api/domains (docs/03-PRD-humanized.md section 10.3): free or taken for one name across several endings, from the registries' RDAP services.
 * An ending that could not be checked, or a name that is not valid as a domain, is simply missing from `results`; the screen shows "Couldn't check
 * domains" for it (FR-CARD-4). Nothing here uses Gemini.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: unknown; endings?: unknown };
    if (typeof body.name !== "string" || !Array.isArray(body.endings)) throw new Error("bad shape");
    const endings = body.endings.filter((e): e is string => typeof e === "string");
    return NextResponse.json({ results: await checkDomains(body.name.slice(0, 80), endings) });
  } catch {
    return NextResponse.json({ code: "failed", message: "The domain check could not be read." }, { status: 400 });
  }
}
