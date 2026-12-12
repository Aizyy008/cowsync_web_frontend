import { createHash } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DJANGO, isHttps, sameOrigin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/**
 * Contact status page backend.
 * - POST {ref, email}: Django checks the email against the message. The short-lived access token it returns is
 *   kept in an httpOnly cookie (never readable by page scripts), bound to this link by a hash of the ref.
 * - GET ?ref=: the timeline, using that cookie. ETag / 304 pass straight through so polling stays cheap.
 */
const COOKIE = "cs_q";
const REF = /^[A-Za-z0-9_\-:.]{10,400}$/;

const err = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
const tag = (ref: string) => createHash("sha256").update(ref).digest("hex").slice(0, 16);

function forwardHeaders(req: Request): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/json" };
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) h["X-Forwarded-For"] = fwd;
  return h;
}

export async function POST(req: Request) {
  if (!DJANGO) return err(503, "not_configured", "The CowSync server is not configured.");
  if (!sameOrigin(req)) return err(403, "bad_origin", "Please reload the page and try again.");
  const body = (await req.json().catch(() => null)) as { ref?: unknown; email?: unknown } | null;
  const ref = typeof body?.ref === "string" ? body.ref : "";
  const email = typeof body?.email === "string" ? body.email.slice(0, 120) : "";
  if (!REF.test(ref)) return err(400, "status_denied", "That email doesn't match this message, or the link has expired.");

  let up: Response;
  try {
    up = await fetch(`${DJANGO}/api/v1/contact/status/`, {
      method: "POST",
      headers: { ...forwardHeaders(req), "Content-Type": "application/json" },
      body: JSON.stringify({ ref, email }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return err(502, "unreachable", "We can't reach CowSync right now. Check your connection and try again.");
  }
  const data = (await up.json().catch(() => null)) as Record<string, unknown> | null;
  if (!up.ok || !data) return NextResponse.json(data || { error: { code: "error", message: "Something went wrong. Please try again." } }, { status: up.status || 502, headers: { "Cache-Control": "no-store" } });

  const access = String(data.access || "");
  const maxAge = Math.min(Number(data.max_age) || 3600, 86400);
  delete data.access;
  delete data.max_age;
  const res = NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(COOKIE, `${tag(ref)}.${access}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps(req.url, req.headers.get("x-forwarded-proto")),
    path: "/api/contact-status",
    maxAge,
  });
  return res;
}

export async function GET(req: Request) {
  if (!DJANGO) return err(503, "not_configured", "The CowSync server is not configured.");
  const ref = new URL(req.url).searchParams.get("ref") || "";
  const raw = (await cookies()).get(COOKIE)?.value || "";
  const dot = raw.indexOf(".");
  // No cookie, or a cookie for a different message: 204 tells the page to ask for the email (not an error).
  if (!REF.test(ref) || dot < 0 || raw.slice(0, dot) !== tag(ref)) return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });

  const h: Record<string, string> = { ...forwardHeaders(req), "X-Status-Access": raw.slice(dot + 1) };
  const inm = req.headers.get("if-none-match");
  if (inm) h["If-None-Match"] = inm;
  let up: Response;
  try {
    up = await fetch(`${DJANGO}/api/v1/contact/status/`, { headers: h, cache: "no-store", signal: AbortSignal.timeout(15000) });
  } catch {
    return err(502, "unreachable", "We can't reach CowSync right now. We'll keep trying.");
  }
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  const etag = up.headers.get("etag");
  if (etag) headers.ETag = etag;
  if (up.status === 304) return new NextResponse(null, { status: 304, headers });
  if (up.status === 401) {
    // The access ran out (24 h) or the message was removed: forget it and ask for the email again.
    const gone = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    gone.cookies.set(COOKIE, "", { path: "/api/contact-status", maxAge: 0 });
    return gone;
  }
  const data = await up.json().catch(() => null);
  return NextResponse.json(data, { status: up.status, headers });
}
