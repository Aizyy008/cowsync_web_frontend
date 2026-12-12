import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AT, DJANGO, RT, sameOrigin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

const fail = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Signs this account out everywhere except this browser. The refresh token stays in its httpOnly cookie:
 * Django needs it to know which session to keep, and the browser never sees it.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "bad_origin", "Please reload the page and try again.");
  if (!DJANGO) return fail(503, "not_configured", "The CowSync server is not configured.");
  const jar = await cookies(); // Next 15: cookies() is async
  const refresh = jar.get(RT)?.value;
  const access = jar.get(AT)?.value;
  if (!refresh || !access) return fail(401, "token_expired", "Please sign in again.");
  let r: Response;
  try {
    r = await fetch(`${DJANGO}/api/v1/auth/sessions/revoke-others/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${access}` },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return fail(502, "unreachable", "We can't reach the CowSync server. Check your connection and try again.");
  }
  const data = await r.json().catch(() => null);
  return NextResponse.json(data ?? {}, { status: r.status, headers: { "Cache-Control": "no-store" } });
}
