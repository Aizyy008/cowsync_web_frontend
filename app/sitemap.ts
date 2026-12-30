import type { MetadataRoute } from "next";
import { getBlogs } from "@/lib/api/public";
import { SITE_URL } from "@/lib/env";
import { localHref } from "@/lib/i18n";
import { getSitePaused } from "@/lib/server/site-paused";
import { OPEN_WHILE_PAUSED } from "@/lib/site-status";

// export const revalidate = 3600;
// Built on request, so a build made while the API sleeps never freezes a wrong list. The lookups below are cached.
export const dynamic = "force-dynamic";

const PAGES: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, freq: "weekly" },
  { path: "/how-it-works", priority: 0.9, freq: "monthly" },
  { path: "/about", priority: 0.7, freq: "monthly" },
  { path: "/blog", priority: 0.8, freq: "weekly" },
  { path: "/contact", priority: 0.6, freq: "yearly" },
  { path: "/security", priority: 0.5, freq: "yearly" },
  { path: "/privacy", priority: 0.3, freq: "yearly" },
  { path: "/delete-account", priority: 0.3, freq: "yearly" },
  { path: "/terms", priority: 0.3, freq: "yearly" },
];

// Before Urdu pages (English only):
// /** Public pages plus every live blog post. If the API is down, the static pages are still listed. */
// export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
//   const now = new Date();
//   const base: MetadataRoute.Sitemap = PAGES.map((p) => ({ url: `${SITE_URL}${p.path === "/" ? "" : p.path}`, lastModified: now, changeFrequency: p.freq, priority: p.priority }));
//   const posts = await getBlogs().catch(() => []);
//   return base.concat(
//     posts.map((b) => {
//       const d = b.date ? new Date(b.date) : now;
//       return { url: `${SITE_URL}/blog/${b.sr_no}`, lastModified: Number.isNaN(d.getTime()) ? now : d, changeFrequency: "monthly" as const, priority: 0.6 };
//     }),
//   );
// }

const abs = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

/** One entry per language for a page, each listing both, so search engines pair the English and Urdu pages. */
function both(path: string, rest: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">): MetadataRoute.Sitemap {
  const en = abs(localHref("en", path));
  const ur = abs(localHref("ur", path));
  const alternates = { languages: { en, ur, "x-default": en } };
  return [{ url: en, alternates, ...rest }, { url: ur, alternates, ...rest }];
}

/**
 * Public pages plus every live blog post, in English and Urdu. While the website is paused, only the pages that still
 * open are listed: the others redirect home, and search engines report a listed page that redirects.
 * Fixed pages carry no lastModified: "now" on every build was not true, and a wrong date makes Google ignore them all.
 * If the API is down, the static pages are still listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // const now = new Date();
  const paused = await getSitePaused();
  const pages = paused ? PAGES.filter((p) => p.path === "/" || OPEN_WHILE_PAUSED.test(p.path)) : PAGES;
  const base = pages.flatMap((p) => both(p.path, { changeFrequency: p.freq, priority: p.priority }));
  if (paused) return base;
  const posts = await getBlogs().catch(() => []);
  return base.concat(
    posts.flatMap((b) => {
      const d = b.date ? new Date(b.date) : null;
      const dated = d && !Number.isNaN(d.getTime()) ? { lastModified: d } : {};
      return both(`/blog/${b.sr_no}`, { ...dated, changeFrequency: "monthly", priority: 0.6 });
    }),
  );
}
