import { NextResponse, type NextRequest } from "next/server";
import { AT, clearSession, fresh, isHttps, KEEP, peek, renewTokens, ROLE, RT, setSession } from "@/lib/server/auth";
import { LAUNCH_PATH, OPEN_WHILE_PAUSED } from "@/lib/site-status";
import { isPublicPath, LANG_COOKIE, langFromPath, localHref, stripLang } from "@/lib/i18n";

/**
 * Old public URLs (FE-15) redirect to the new kebab-case routes.
 * This lives in middleware, not next.config redirects, because Vercel's edge router
 * matches config redirects case-insensitively: "/Login" -> "/login" would also catch
 * "/login" and loop. Here the path is compared exactly.
 */
const OLD: Record<string, string> = {
  "/Login": "/login",
  "/Signup": "/signup",
  "/ContactUs": "/contact",
  "/forgotPassword": "/forgot-password",
  // The old admin pages are replaced by the admin console. Their files stay in the repo, unreachable.
  "/AdminDashboard": "/admin",
  "/UserRecords": "/admin/users",
  "/FarmRecords": "/admin/farms",
  "/ShopRecords": "/admin/shops",
  "/MedicineRecords": "/admin/medicines",
  "/VetDoctorRecords": "/admin/vets",
  "/SubscriptionPlanRecords": "/admin/plans",
  "/Blogs": "/admin/blog",
  "/Queries": "/admin/support",
  "/AdminReports": "/admin/reports",
  "/AdminSetting": "/admin/settings",
  "/AdminEditInfo": "/admin/settings",
  // The old farmer pages, all replaced by the farmer workspace. Their files stay in the repo, unreachable.
  "/FarmOwnerDashboard": "/farm",
  "/FarmOwnerFarmRecords": "/farm/farms",
  "/CowRecords": "/farm/cows",
  "/CowMilkRecords": "/farm/milk",
  "/IoTSensorDetails": "/farm/vitals",
  "/IOTDiseaseRecord": "/farm/disease",
  "/CowHealthRecords": "/farm/disease",
  "/DiseasePreventions": "/farm/prevention",
  "/Geofencing": "/farm/geofence",
  "/ContactVeterinary": "/farm/vets",
  "/Appointment": "/farm/vets", // vet booking is not offered; the clinic page has call and route
  "/FarmerReports": "/farm/reports",
  "/EditProfile": "/farm/settings",
};

function toLogin(req: NextRequest, expired: boolean) {
  const url = req.nextUrl.clone();
  // url.pathname = "/login";
  url.pathname = req.cookies.get(LANG_COOKIE)?.value === "ur" ? "/ur/login" : "/login";
  url.search = "";
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  if (expired) url.searchParams.set("expired", "1");
  const res = NextResponse.redirect(url, 307);
  clearSession(res);
  return res;
}

const HOME: Record<string, string> = { Admin: "/admin", Farmer: "/farm" };

/**
 * First gate for a workspace (admin console or farmer workspace). It reads the role claim only to route; the
 * real checks happen in the workspace layout (/auth/me) and in Django on every API call. A stale access token
 * is renewed here so pages load signed in. Someone with the other role is sent to their own workspace.
 */
async function guardRole(req: NextRequest, role: "Admin" | "Farmer") {
  const access = req.cookies.get(AT)?.value;
  const refresh = req.cookies.get(RT)?.value;
  const elsewhere = (r?: string) => new URL(HOME[r || ""] || "/login", req.url);
  if (fresh(access)) {
    const r = peek(access)?.role;
    if (r === role) return NextResponse.next();
    return NextResponse.redirect(elsewhere(r), 307);
  }
  if (!refresh) return toLogin(req, !!access);
  // const tokens = await refreshTokens(refresh);
  // if (!tokens) return toLogin(req, true);
  const tokens = await renewTokens(refresh, req.headers.get("x-forwarded-for"));
  // No answer from the server: keep the session and let the page load; its layout shows "can't reach CowSync".
  if (tokens === "unavailable") return NextResponse.next();
  if (tokens === "ended") return toLogin(req, true);
  const secure = isHttps(req.url, req.headers.get("x-forwarded-proto"));
  const keep = req.cookies.get(KEEP)?.value !== "0";
  const r = peek(tokens.access)?.role;
  if (r !== role) {
    const res = NextResponse.redirect(elsewhere(r), 307);
    setSession(res, tokens, keep, secure);
    return res;
  }
  // Hand the new access token to this request too, so the layout's /auth/me check sees it.
  const headers = new Headers(req.headers);
  req.cookies.set(AT, tokens.access);
  req.cookies.set(RT, tokens.refresh);
  headers.set("cookie", req.cookies.toString());
  const res = NextResponse.next({ request: { headers } });
  setSession(res, tokens, keep, secure);
  return res;
}

/*
 * The admin-only guard before the farmer workspace existed (non-admins went to the old farmer dashboard):
async function guardAdmin(req: NextRequest) {
  const access = req.cookies.get(AT)?.value;
  const refresh = req.cookies.get(RT)?.value;
  if (fresh(access)) {
    if (peek(access)?.role === "Admin") return NextResponse.next();
    return NextResponse.redirect(new URL("/FarmOwnerDashboard", req.url), 307);
  }
  if (!refresh) return toLogin(req, !!access);
  const tokens = await refreshTokens(refresh);
  if (!tokens) return toLogin(req, true);
  if (peek(tokens.access)?.role !== "Admin") {
    const res = NextResponse.redirect(new URL("/FarmOwnerDashboard", req.url), 307);
    setSession(res, tokens, req.cookies.get(KEEP)?.value !== "0", isHttps(req.url, req.headers.get("x-forwarded-proto")));
    return res;
  }
  const headers = new Headers(req.headers);
  req.cookies.set(AT, tokens.access);
  req.cookies.set(RT, tokens.refresh);
  headers.set("cookie", req.cookies.toString());
  const res = NextResponse.next({ request: { headers } });
  setSession(res, tokens, req.cookies.get(KEEP)?.value !== "0", isHttps(req.url, req.headers.get("x-forwarded-proto")));
  return res;
}
*/

/*
 * Before the website pause switch:
 * export function middleware(req: NextRequest) {
 *   const { pathname, search } = req.nextUrl;
 *   // if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(req);
 *   if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardRole(req, "Admin");
 *   if (pathname === "/farm" || pathname.startsWith("/farm/")) return guardRole(req, "Farmer");
 *   let to = OLD[pathname];
 *   const blog = /^\/Myblogs\/(\d{1,9})\/?$/.exec(pathname);
 *   if (!to && blog) to = `/blog/${blog[1]}`;
 *   if (!to) return NextResponse.next();
 *   const url = req.nextUrl.clone();
 *   url.pathname = to;
 *   url.search = search;
 *   return NextResponse.redirect(url, 308);
 * }
 */

// ---------- website pause switch (Admin → Settings → Website) ----------

/** Last answer from /api/site-status, kept 15 s per edge instance so most requests skip the lookup. */
let known: { paused: boolean; at: number } | null = null;

async function sitePaused(req: NextRequest): Promise<boolean> {
  if (known && Date.now() - known.at < 15_000) return known.paused;
  try {
    const r = await fetch(new URL("/api/site-status", req.url), { cache: "no-store", signal: AbortSignal.timeout(4000) });
    const paused = r.ok && (await r.json())?.paused === true;
    known = { paused, at: Date.now() };
    return paused;
  } catch {
    // No answer: keep the last one, else stay live (the switch hides pages; Django still guards the data).
    return known?.paused ?? false;
  }
}

/**
 * Lets a signed-in admin preview the real site while it is paused. Routing only: the public pages hold nothing
 * private, and /admin and /farm still check the real token (guardRole, the workspace layouts and Django).
 */
const isAdmin = (req: NextRequest) =>
  peek(req.cookies.get(AT)?.value)?.role === "Admin" || (req.cookies.get(ROLE)?.value === "Admin" && !!req.cookies.get(RT)?.value);

const toHome = (req: NextRequest) => {
  const url = req.nextUrl.clone();
  // url.pathname = "/";
  url.pathname = langFromPath(req.nextUrl.pathname) === "ur" || req.cookies.get(LANG_COOKIE)?.value === "ur" ? "/ur" : "/";
  url.search = "";
  return NextResponse.redirect(url, 307);
};

// Before Urdu (/ur) pages:
// /** Public pages: live → as normal. Paused → "/" shows the launching page, every other page goes to "/". */
// async function gatePublic(req: NextRequest) {
//   const { pathname } = req.nextUrl;
//   if (OPEN_WHILE_PAUSED.test(pathname)) return NextResponse.next();
//   // The launching page is only ever shown at "/"; admins may open it directly to preview it.
//   // In local development it opens directly too, so the page can be checked without pausing the real site.
//   if (pathname === LAUNCH_PATH || pathname.startsWith(LAUNCH_PATH + "/"))
//     return isAdmin(req) || process.env.NODE_ENV === "development" ? NextResponse.next() : toHome(req);
//   if (!(await sitePaused(req)) || isAdmin(req)) return NextResponse.next();
//   if (pathname !== "/") return toHome(req);
//   const url = req.nextUrl.clone();
//   url.pathname = LAUNCH_PATH;
//   return NextResponse.rewrite(url);
// }
//

/**
 * Someone who picked a language (cookie cs_lang, set by the language switch) and opens a public page in the other
 * one is sent to the same page in their language. Never from Accept-Language: search engines and first visits
 * always get exactly the URL they asked for.
 */
function langTwin(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const want = req.cookies.get(LANG_COOKIE)?.value;
  if ((want !== "en" && want !== "ur") || !isPublicPath(pathname) || langFromPath(pathname) === want) return null;
  if (stripLang(pathname) === LAUNCH_PATH) return null;
  const url = req.nextUrl.clone();
  url.pathname = localHref(want, pathname);
  url.search = search;
  return NextResponse.redirect(url, 307);
}

/** Public pages: live → as normal. Paused → "/" (or "/ur") shows the launching page, every other page goes home. */
async function gatePublic(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const twin = langTwin(req);
  if (twin) return twin;
  const ur = langFromPath(pathname) === "ur";
  const bare = stripLang(pathname);
  if (OPEN_WHILE_PAUSED.test(bare)) return NextResponse.next();
  // The launching page is only ever shown at "/"; admins may open it directly to preview it.
  // In local development it opens directly too, so the page can be checked without pausing the real site.
  if (bare === LAUNCH_PATH || bare.startsWith(LAUNCH_PATH + "/"))
    return isAdmin(req) || process.env.NODE_ENV === "development" ? NextResponse.next() : toHome(req);
  if (!(await sitePaused(req)) || isAdmin(req)) return NextResponse.next();
  if (bare !== "/") return toHome(req);
  const url = req.nextUrl.clone();
  url.pathname = ur ? `/ur${LAUNCH_PATH}` : LAUNCH_PATH;
  return NextResponse.rewrite(url);
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardRole(req, "Admin");
  if (pathname === "/farm" || pathname.startsWith("/farm/")) {
    if (!isAdmin(req) && (await sitePaused(req))) return toHome(req);
    return guardRole(req, "Farmer");
  }
  let to = OLD[pathname];
  const blog = /^\/Myblogs\/(\d{1,9})\/?$/.exec(pathname);
  if (!to && blog) to = `/blog/${blog[1]}`;
  if (!to) return gatePublic(req);
  const url = req.nextUrl.clone();
  url.pathname = to;
  url.search = search;
  return NextResponse.redirect(url, 308);
}

/*
 * Before the website pause switch, only the old URLs and the workspaces went through middleware:
 * export const config = {
 *   matcher: [
 *     "/Login", "/Signup", "/ContactUs", "/forgotPassword", "/Myblogs/:id*",
 *     "/AdminDashboard", "/UserRecords", "/FarmRecords", "/ShopRecords", "/MedicineRecords", "/VetDoctorRecords",
 *     "/SubscriptionPlanRecords", "/Blogs", "/Queries", "/AdminReports", "/AdminSetting", "/AdminEditInfo",
 *     "/FarmOwnerDashboard", "/FarmOwnerFarmRecords", "/CowRecords", "/CowMilkRecords",
 *     "/IoTSensorDetails", "/IOTDiseaseRecord", "/CowHealthRecords", "/DiseasePreventions", "/Geofencing",
 *     "/ContactVeterinary", "/Appointment", "/FarmerReports", "/EditProfile",
 *     "/admin", "/admin/:path*", "/farm", "/farm/:path*",
 *   ],
 * };
 */
export const config = {
  // Every page. Not /api, Next's own files, or anything with a file extension (images, robots.txt, sitemap.xml, icons).
  matcher: ["/((?!api/|_next/|.*\\.[A-Za-z0-9]+$).*)"],
};
