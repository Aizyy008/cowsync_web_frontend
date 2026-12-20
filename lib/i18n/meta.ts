import type { Metadata } from "next";
import { localHref, type Lang } from "./index";
import { getT } from "./server";

/**
 * Page metadata for one language: translated title and description, the canonical URL for this language, and
 * hreflang links to both, so search engines show each person the page in their language.
 * `path` is the English path ("/about"); the Urdu one is derived ("/ur/about").
 */
export function i18nMeta(lang: Lang, path: string, m: Metadata = {}): Metadata {
  const t = getT(lang);
  const tr = (s: unknown) => (typeof s === "string" ? t(s) : s);
  const title =
    typeof m.title === "string" ? t(m.title)
    : m.title && typeof m.title === "object" && "absolute" in m.title && typeof m.title.absolute === "string" ? { absolute: t(m.title.absolute) }
    : m.title;
  const en = localHref("en", path);
  const ur = localHref("ur", path);
  const out: Metadata = {
    ...m,
    title,
    description: tr(m.description) as Metadata["description"],
    alternates: { ...m.alternates, canonical: lang === "ur" ? ur : en, languages: { en, ur, "x-default": en } },
  };
  if (lang === "ur") {
    const ogTitle = typeof title === "string" ? title : title && typeof title === "object" && "absolute" in title ? title.absolute : undefined;
    out.openGraph = {
      type: "website",
      siteName: "CowSync",
      locale: "ur_PK",
      alternateLocale: ["en_GB"],
      url: ur,
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(out.description ? { description: out.description } : {}),
      images: [{ url: "/brand/dashboard.webp", width: 1440, height: 880, alt: t("The CowSync farmer dashboard") }],
    };
  }
  return out;
}
