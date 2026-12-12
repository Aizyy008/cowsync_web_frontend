import { NextResponse } from "next/server";
import { DJANGO, PWWEAK, isHttps, sameOrigin, setSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";
// The API host (Render free plan) can take up to a minute to wake after idle; give the first sign-in time.
export const maxDuration = 60;

const fail = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status });

/** Signs in against Django v1 and keeps the tokens in httpOnly cookies. The browser only gets the profile. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "bad_origin", "Please reload the page and try again.");
  if (!DJANGO) return fail(503, "not_configured", "Sign-in is not available right now. Please try again later.");
  let body: { username?: unknown; password?: unknown; remember?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail(400, "bad_request", "Enter your username and password.");
  }
  const username = typeof body.username === "string" ? body.username.trim().slice(0, 150) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 256) : "";
  if (!username || !password) return fail(400, "missing_fields", "Enter your username and password.");

  let r: Response;
  try {
    r = await fetch(`${DJANGO}/api/v1/auth/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // Django throttles sign-in per client IP, so pass the caller's address along.
        "X-Forwarded-For": req.headers.get("x-forwarded-for") || "",
        // The activity log names the device from this; without it every web sign-in reads "node".
        "User-Agent": (req.headers.get("user-agent") || "").slice(0, 300),
      },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
      signal: AbortSignal.timeout(55000),
    });
  } catch {
    return fail(502, "unreachable", "We can't reach CowSync right now. Check your connection and try again.");
  }
  const d = await r.json().catch(() => null);
  if (!r.ok || !d?.access || !d?.refresh) {
    if (d?.error) return NextResponse.json({ error: d.error }, { status: r.status });
    return fail(r.status >= 500 ? 502 : r.status, "server_error", "Something went wrong on our side. Try again in a minute.");
  }
  const res = NextResponse.json({ user: d.user });
  const secure = isHttps(req.url, req.headers.get("x-forwarded-proto"));
  // setSession(res, { access: d.access, refresh: d.refresh }, body.remember !== false, isHttps(req.url, req.headers.get("x-forwarded-proto")));
  setSession(res, { access: d.access, refresh: d.refresh }, body.remember !== false, secure);
  // The password itself never leaves Django; only its yes/no verdict against today's rule comes back.
  if (d.password_weak) res.cookies.set(PWWEAK, "1", { httpOnly: false, secure, sameSite: "lax", path: "/" });
  else res.cookies.set(PWWEAK, "", { path: "/", maxAge: 0 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}
