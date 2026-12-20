import type { Metadata } from "next";
import Hero from "@/components/public/landing/Hero";
import { BlogTeaser, Bento, Cta, FaqSection, How, OnTheFarm, Pricing, StatsRow } from "@/components/public/landing/Sections";
import { FieldBg } from "@/components/public/art";
import SiteFooter from "@/components/public/SiteFooter";
import { getBlogs, getStats } from "@/lib/api/public";
import { SITE_URL } from "@/lib/env";
import { BRAND, BRAND_DESCRIPTION, BRAND_FULL, BRAND_TITLE } from "@/lib/brand";
import { ORG_JSON_LD } from "@/lib/jsonld";
import { i18nMeta } from "@/lib/i18n/meta";

// export const metadata: Metadata = { alternates: { canonical: "/" },
export const metadata: Metadata = i18nMeta("en", "/", {
  // title: { absolute: "CowSync · Know before it shows" },
  // description: "Smart collars, an app and a dashboard for dairy farms in Pakistan. Early health alerts, milk records, geofencing and a vet nearby.",
  title: { absolute: BRAND_TITLE },
  description: BRAND_DESCRIPTION,
});

/** Tells search engines who CowSync is, so a search for the name finds this site. Facts only, no ratings or prices. */
// Moved to lib/jsonld.ts (shared with the launching page):
// const JSON_LD = {
//   "@context": "https://schema.org",
//   "@graph": [
//     {
//       "@type": "Organization",
//       "@id": `${SITE_URL}/#organization`,
//       name: BRAND,
//       alternateName: [BRAND_FULL, "Cow Sync"],
//       url: SITE_URL,
//       logo: `${SITE_URL}/brand/logo-256.png`,
//       description: BRAND_DESCRIPTION,
//       address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
//       areaServed: { "@type": "Country", name: "Pakistan" },
//     },
//     {
//       "@type": "WebSite",
//       "@id": `${SITE_URL}/#website`,
//       name: BRAND,
//       alternateName: [BRAND_FULL, "Cow Sync"],
//       url: SITE_URL,
//       inLanguage: "en",
//       publisher: { "@id": `${SITE_URL}/#organization` },
//     },
//   ],
// };
const JSON_LD = ORG_JSON_LD;

export const revalidate = 300;

export default async function Home() {
  const [stats, blogs] = await Promise.all([getStats(), getBlogs().catch(() => null)]);
  return (
    <main className="p3">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      <Hero />
      <div className="dk">
        <FieldBg h={5600} seed={4} />
        <div className="lay">
          <StatsRow stats={stats} />
          <Bento />
          <How />
          <OnTheFarm />
          <Pricing />
          <FaqSection />
          <BlogTeaser blogs={blogs} />
          <Cta />
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
