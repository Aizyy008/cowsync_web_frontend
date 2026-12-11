import { NextResponse } from "next/server";
import { clearSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/**
 * Ends a session the server no longer accepts (expired, revoked, blocked or not an admin) and sends the
 * user to sign in. Server components can't clear cookies, so the admin layout redirects here.
 * Only clears cookies, so a cross-site link to it can do no harm beyond signing someone out.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const why = url.searchParams.get("why");
  const next = url.searchParams.get("next") || "";
  const to = new URL("/login", url);
  // Same pattern the sign-in page accepts: an /admin path with an optional simple query, nothing else.
  if (/^\/admin(\/[\w-]+)*\/?(\?[\w=&%.-]*)?$/.test(next)) to.searchParams.set("next", next);
  if (why === "expired" || why === "denied" || why === "blocked") to.searchParams.set(why, "1");
  const res = NextResponse.redirect(to, 303);
  clearSession(res);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
