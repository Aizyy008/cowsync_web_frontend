import { NextResponse, type NextRequest } from "next/server";
import { AT, clearSession, fresh, isHttps, KEEP, peek, refreshTokens, RT, setSession } from "@/lib/server/auth";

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
};

function toLogin(req: NextRequest, expired: boolean) {
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  if (expired) url.searchParams.set("expired", "1");
  const res = NextResponse.redirect(url, 307);
  clearSession(res);
  return res;
}

/**
 * First gate for the admin console. It reads the role claim only to route; the real checks happen in
 * the admin layout (/auth/me) and in Django on every API call. A stale access token is renewed here so
 * pages load signed in.
 */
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
  // Hand the new access token to this request too, so the layout's /auth/me check sees it.
  const headers = new Headers(req.headers);
  req.cookies.set(AT, tokens.access);
  req.cookies.set(RT, tokens.refresh);
  headers.set("cookie", req.cookies.toString());
  const res = NextResponse.next({ request: { headers } });
  setSession(res, tokens, req.cookies.get(KEEP)?.value !== "0", isHttps(req.url, req.headers.get("x-forwarded-proto")));
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(req);
  let to = OLD[pathname];
  const blog = /^\/Myblogs\/(\d{1,9})\/?$/.exec(pathname);
  if (!to && blog) to = `/blog/${blog[1]}`;
  if (!to) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = to;
  url.search = search;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: [
    "/Login", "/Signup", "/ContactUs", "/forgotPassword", "/Myblogs/:id*",
    "/AdminDashboard", "/UserRecords", "/FarmRecords", "/ShopRecords", "/MedicineRecords", "/VetDoctorRecords",
    "/SubscriptionPlanRecords", "/Blogs", "/Queries", "/AdminReports", "/AdminSetting", "/AdminEditInfo",
    "/admin", "/admin/:path*",
  ],
};
