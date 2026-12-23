import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SITE_STATUS_TAG } from "@/lib/site-status";
import { LANG_COOKIE, parseLang } from "@/lib/i18n";
import { AT, DJANGO, fresh, isHttps, KEEP, PWWEAK, sameOrigin, setSession, type Tokens } from "@/lib/server/auth";

export const dynamic = "force-dynamic";
// Room for one retry of a read while the API host wakes from sleep (two tries of at most 28 s each).
export const maxDuration = 60;

/**
 * Backend-for-frontend proxy for the v1 API.
 * - Only an allow-listed set of paths is forwarded, and only to DJANGO/api/v1/.
 * - The access token comes from the httpOnly cookie. When it is stale the proxy answers 401 token_expired
 *   and the browser refreshes once through /api/auth/refresh (single flight), so parallel calls never race
 *   to rotate the same refresh token.
 * - Writes must come from this site (Origin check), on top of SameSite=Lax cookies.
 * - Tokens in a response (password change) are moved into cookies and removed from the body.
 */
const SEG = /^[a-z0-9_-]{1,64}$/i;
// const ALLOWED = [/^admin(\/[a-z0-9_-]+){1,4}$/i, /^auth\/(me|password\/change)$/, /^auth\/password-reset\/(request|verify|confirm)$/, /^contact$/];
const ALLOWED = [
  /^admin(\/[a-z0-9_-]+){1,4}$/i,
  /^farm(\/[a-z0-9_-]+){1,4}$/i, // farmer workspace; Django scopes every query to the signed-in farmer
  /^me\/(activity|activity\/facets|export|export\/[a-z0-9_-]+|farms\/\d{1,9}\/report)$/i,
  /^auth\/(me|password\/change)$/,
  /^auth\/password-reset\/(request|verify|confirm)$/,
  /^contact$/,
];
// const PUBLIC = /^auth\/password-reset\//;
const PUBLIC = /^(auth\/password-reset\/|contact$)/; // no token sent: these work signed out
const MAX_BODY = 6 * 1024 * 1024;

const err = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });

// Next 14 form: async function handle(req: Request, { params }: { params: { path: string[] } }) {
async function handle(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const params = await ctx.params; // Next 15: route params are a Promise
  const segs = params.path || [];
  if (!segs.every((s) => SEG.test(s))) return err(404, "not_found", "We couldn't find that.");
  const path = segs.join("/");
  if (!ALLOWED.some((r) => r.test(path))) return err(404, "not_found", "We couldn't find that.");
  if (!DJANGO) return err(503, "not_configured", "The CowSync server is not configured.");
  if (req.method !== "GET" && req.method !== "HEAD" && !sameOrigin(req)) return err(403, "bad_origin", "Please reload the page and try again.");

  let body: ArrayBuffer | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX_BODY) return err(413, "too_large", "That file is too large. Use an image under 5 MB.");
    body = await req.arrayBuffer();
    if (body.byteLength > MAX_BODY) return err(413, "too_large", "That file is too large. Use an image under 5 MB.");
  }

  const jar = await cookies(); // Next 15: cookies() is async
  const isPublic = PUBLIC.test(path);
  const access = jar.get(AT)?.value;
  if (!isPublic && !fresh(access, 5)) return err(401, "token_expired", "Please sign in again.");
  let renewed: Tokens | null = null;

  const search = new URL(req.url).search;
  // Django answers messages in the language the person chose on this site (cs_lang), never the browser's guess.
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const target = `${DJANGO}/api/v1/${path}/${search}`;
  const send = (token?: string, waitMs = 30000) => {
    const h: Record<string, string> = { Accept: req.headers.get("accept") || "application/json", "Accept-Language": lang };
    const ct = req.headers.get("content-type");
    if (ct) h["Content-Type"] = ct;
    if (token && !isPublic) h.Authorization = `Bearer ${token}`;
    const fwd = req.headers.get("x-forwarded-for");
    if (fwd) h["X-Forwarded-For"] = fwd;
    const ua = req.headers.get("user-agent");
    if (ua) h["User-Agent"] = ua.slice(0, 300); // the activity log's device name
    // Polled endpoints (alerts, live vitals) answer 304 when nothing changed.
    const inm = req.headers.get("if-none-match");
    if (inm && req.method === "GET") h["If-None-Match"] = inm.slice(0, 200);
    return fetch(target, { method: req.method, headers: h, body, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(waitMs) });
  };

  let upstream: Response;
  // try {
  //   upstream = await send(access);
  // } catch {
  //   return err(502, "unreachable", "We can't reach the CowSync server. Check your connection and try again.");
  // }
  try {
    upstream = await send(access, req.method === "GET" ? 28000 : 30000);
  } catch {
    // A read is tried once more: the free API host sleeps when idle and its first answer can be slow.
    // Writes are never repeated, because they may have reached the server.
    if (req.method !== "GET") return err(502, "unreachable", "We can't reach the CowSync server. Check your connection and try again.");
    try {
      upstream = await send(access, 28000);
    } catch {
      return err(502, "unreachable", "We can't reach the CowSync server. Check your connection and try again.");
    }
  }

  const secure = isHttps(req.url, req.headers.get("x-forwarded-proto"));
  const keep = jar.get(KEEP)?.value !== "0";
  const type = upstream.headers.get("content-type") || "";
  let res: NextResponse;

  if (upstream.status === 304) {
    res = new NextResponse(null, { status: 304 });
  } else if (type.includes("application/json")) {
    const data = await upstream.json().catch(() => null);
    if (data && typeof data === "object" && "access" in data && "refresh" in data) {
      // Password change: Django issues a fresh pair. Keep it in cookies only.
      renewed = { access: String(data.access), refresh: String(data.refresh) };
      delete data.access;
      delete data.refresh;
    }
    res = NextResponse.json(data, { status: upstream.status });
  } else {
    const headers = new Headers();
    if (type) headers.set("Content-Type", type);
    const cd = upstream.headers.get("content-disposition");
    if (cd) headers.set("Content-Disposition", cd);
    res = new NextResponse(upstream.status === 204 ? null : upstream.body, { status: upstream.status, headers });
  }
  const etag = upstream.headers.get("etag");
  if (etag && req.method === "GET") {
    res.headers.set("ETag", etag);
    // The browser may keep it to revalidate (If-None-Match), never reuse it without asking.
    res.headers.set("Cache-Control", "private, no-cache");
  } else res.headers.set("Cache-Control", "no-store");
  if (renewed) setSession(res, renewed, keep, secure);
  // A successful password change also ends the "please change your password" prompt.
  if (renewed && /^auth\/password\/change\/?$/.test(path)) res.cookies.set(PWWEAK, "", { path: "/", maxAge: 0 });
  // The website pause switch changed (Django checked the Admin role): drop the cached status so it applies now.
  if (req.method === "PATCH" && path === "admin/site" && upstream.ok) revalidateTag(SITE_STATUS_TAG);
  return res;
}

export { handle as GET, handle as POST, handle as PATCH, handle as PUT, handle as DELETE };
