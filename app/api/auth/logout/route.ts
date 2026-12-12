import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AT, clearSession, DJANGO, RT, sameOrigin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/** Revokes the refresh token on the server (best effort) and always clears the cookies. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: { code: "bad_origin", message: "Please reload the page and try again." } }, { status: 403 });
  const jar = await cookies(); // Next 15: cookies() is async
  const refresh = jar.get(RT)?.value;
  const access = jar.get(AT)?.value;
  if (refresh && DJANGO) {
    try {
      await fetch(`${DJANGO}/api/v1/auth/logout/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(access ? { Authorization: `Bearer ${access}` } : {}) },
        body: JSON.stringify({ refresh }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      // The cookies are cleared anyway; the token expires on its own.
    }
  }
  const res = new NextResponse(null, { status: 204 });
  clearSession(res);
  return res;
}
