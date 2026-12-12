import type { MetadataRoute } from "next";
import { getBlogs } from "@/lib/api/public";
import { SITE_URL } from "@/lib/env";

export const revalidate = 3600;

const PAGES: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, freq: "weekly" },
  { path: "/how-it-works", priority: 0.9, freq: "monthly" },
  { path: "/about", priority: 0.7, freq: "monthly" },
  { path: "/blog", priority: 0.8, freq: "weekly" },
  { path: "/contact", priority: 0.6, freq: "yearly" },
  { path: "/security", priority: 0.5, freq: "yearly" },
  { path: "/privacy", priority: 0.3, freq: "yearly" },
  { path: "/terms", priority: 0.3, freq: "yearly" },
];

/** Public pages plus every live blog post. If the API is down, the static pages are still listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const base: MetadataRoute.Sitemap = PAGES.map((p) => ({ url: `${SITE_URL}${p.path === "/" ? "" : p.path}`, lastModified: now, changeFrequency: p.freq, priority: p.priority }));
  const posts = await getBlogs().catch(() => []);
  return base.concat(
    posts.map((b) => {
      const d = b.date ? new Date(b.date) : now;
      return { url: `${SITE_URL}/blog/${b.sr_no}`, lastModified: Number.isNaN(d.getTime()) ? now : d, changeFrequency: "monthly" as const, priority: 0.6 };
    }),
  );
}
