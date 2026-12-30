import { DJANGO } from "@/lib/server/auth";
import { SITE_STATUS_TAG } from "@/lib/site-status";

/**
 * Is the public website paused? One lookup for the status route (read by middleware.ts) and the sitemap.
 * The answer sits in Next's data cache (one day, stale-while-revalidate), so a sleeping backend never slows the
 * site or flips it. The admin switch (api/v1 proxy, PATCH admin/site) clears the cache tag, so a change applies
 * on the next request. With no cached answer and no backend, the site stays live: the switch only hides pages,
 * Django still protects the data.
 */
export async function getSitePaused(): Promise<boolean> {
  if (!DJANGO) return false;
  try {
    const r = await fetch(`${DJANGO}/api/v1/site/status/`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400, tags: [SITE_STATUS_TAG] },
      signal: AbortSignal.timeout(8000),
    });
    return r.ok && (await r.json())?.paused === true;
  } catch {
    return false;
  }
}
