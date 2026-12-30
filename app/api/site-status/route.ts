import { NextResponse } from "next/server";
import { getSitePaused } from "@/lib/server/site-paused";

export const dynamic = "force-dynamic";

/**
 * Is the public website paused? Read by middleware.ts on public pages.
 * The cached lookup lives in lib/server/site-paused.ts, shared with the sitemap.
 */
export async function GET() {
  // let paused = false;
  // if (DJANGO) {
  //   try {
  //     const r = await fetch(`${DJANGO}/api/v1/site/status/`, {
  //       headers: { Accept: "application/json" },
  //       next: { revalidate: 86400, tags: [SITE_STATUS_TAG] },
  //       signal: AbortSignal.timeout(8000),
  //     });
  //     if (r.ok) paused = (await r.json())?.paused === true;
  //   } catch {
  //     paused = false;
  //   }
  // }
  const paused = await getSitePaused();
  return NextResponse.json({ paused }, { headers: { "Cache-Control": "no-store" } });
}
