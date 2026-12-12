import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";

/** Public pages are open to search engines; the consoles, sign-in flows and API are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/farm", "/api/", "/login", "/signup", "/forgot-password", "/contact/status"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
