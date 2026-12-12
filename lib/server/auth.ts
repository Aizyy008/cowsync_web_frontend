/**
 * Web session for the v1 API (Admin console, and the Farmer sign-in that comes with it).
 *
 * - Tokens live only in httpOnly cookies set by our own route handlers: browser JS can never read them.
 * - `cs_role` is a readable hint used for routing only (where to send a signed-in user). It grants nothing:
 *   middleware, the admin layout and Django check the real token on every request.
 * - Works in both the Edge runtime (middleware) and Node (route handlers): no Node-only imports.
 */
import type { NextResponse } from "next/server";

export const AT = "cs_at";
export const RT = "cs_rt";
export const ROLE = "cs_role";
export const KEEP = "cs_keep";
/** Readable hint: the password used at sign-in fails the current rule, so the console asks for a new one. Grants nothing. */
export const PWWEAK = "cs_pwweak";

const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

const trim = (v: string | undefined) => (v || "").trim().replace(/\/+$/, "");

/** Django base URL for server-side calls. A server-only DJANGO_API_URL wins, else the public one. */
export const DJANGO = trim(process.env.DJANGO_API_URL) || trim(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL);

export type Tokens = { access: string; refresh: string };

/** Reads the payload of a JWT without verifying it. Used for routing decisions only, never for access. */
export function peek(token: string | undefined): { role?: string; exp?: number; user_id?: number } | null {
  if (!token) return null;
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(b64 + "===".slice((b64.length + 3) % 4));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** True while the access token has at least `skew` seconds left. */
export const fresh = (token: string | undefined, skew = 20) => {
  const p = peek(token);
  return !!p?.exp && p.exp * 1000 > Date.now() + skew * 1000;
};

export const isHttps = (url: string, proto?: string | null) => (proto ? proto.split(",")[0].trim() === "https" : url.startsWith("https:"));

export function setSession(res: NextResponse, t: Tokens, keep: boolean, secure: boolean) {
  const base = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };
  res.cookies.set(AT, t.access, { ...base, maxAge: ACCESS_MAX_AGE });
  res.cookies.set(RT, t.refresh, keep ? { ...base, maxAge: REFRESH_MAX_AGE } : base);
  const role = peek(t.access)?.role || "";
  const hint = { httpOnly: false, secure, sameSite: "lax" as const, path: "/" };
  res.cookies.set(ROLE, role, keep ? { ...hint, maxAge: REFRESH_MAX_AGE } : hint);
  res.cookies.set(KEEP, keep ? "1" : "0", keep ? { ...hint, maxAge: REFRESH_MAX_AGE } : hint);
}

export function clearSession(res: NextResponse) {
  // for (const name of [AT, RT, ROLE, KEEP]) res.cookies.set(name, "", { path: "/", maxAge: 0 });
  for (const name of [AT, RT, ROLE, KEEP, PWWEAK]) res.cookies.set(name, "", { path: "/", maxAge: 0 });
}

/** Swaps a refresh token for a new pair. Null when the session is over (expired, revoked or user blocked). */
export async function refreshTokens(refresh: string | undefined): Promise<Tokens | null> {
  if (!refresh || !DJANGO) return null;
  try {
    const r = await fetch(`${DJANGO}/api/v1/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) return null;
    const d = (await r.json()) as Partial<Tokens>;
    return d.access && d.refresh ? { access: d.access, refresh: d.refresh } : null;
  } catch {
    return null;
  }
}

/** Same-origin check for state-changing requests (CSRF defence on top of SameSite=Lax). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}
