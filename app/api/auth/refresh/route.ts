import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AT, clearSession, fresh, isHttps, KEEP, renewTokens, RT, sameOrigin, setSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/**
 * Renews the session cookies. The browser calls this once (single flight) when the proxy says token_expired.
 * If another tab already renewed them, the cookies sent here are fresh and nothing else is needed.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: { code: "bad_origin", message: "Please reload the page and try again." } }, { status: 403 });
  const jar = await cookies(); // Next 15: cookies() is async
  if (fresh(jar.get(AT)?.value, 30)) return new NextResponse(null, { status: 204 });
  // const tokens = await refreshTokens(jar.get(RT)?.value);
  // if (!tokens) { …401 and clearSession… }
  const tokens = await renewTokens(jar.get(RT)?.value, req.headers.get("x-forwarded-for"));
  if (tokens === "unavailable") {
    // The server did not answer: keep the session, the page says it can't reach CowSync and tries again later.
    return NextResponse.json({ error: { code: "server_unavailable", message: "We can't reach the CowSync server. Check your connection and try again." } }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  if (tokens === "ended") {
    const res = NextResponse.json({ error: { code: "session_expired", message: "Please sign in again." } }, { status: 401 });
    clearSession(res);
    return res;
  }
  const res = new NextResponse(null, { status: 204 });
  setSession(res, tokens, jar.get(KEEP)?.value !== "0", isHttps(req.url, req.headers.get("x-forwarded-proto")));
  res.headers.set("Cache-Control", "no-store");
  return res;
}
