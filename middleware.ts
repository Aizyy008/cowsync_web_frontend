import { NextResponse, type NextRequest } from "next/server";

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
};

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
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
  matcher: ["/Login", "/Signup", "/ContactUs", "/forgotPassword", "/Myblogs/:id*"],
};
