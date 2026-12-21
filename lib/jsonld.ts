import { SITE_URL } from "@/lib/env";
import { BRAND, BRAND_DESCRIPTION, BRAND_FULL, SOCIAL } from "@/lib/brand";

/** Organization + WebSite structured data, shared by the home page and the launching page (same URL "/"). */
export const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND,
      alternateName: [BRAND_FULL, "Cow Sync"],
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo-256.png`,
      description: BRAND_DESCRIPTION,
      // address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
      address: { "@type": "PostalAddress", addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" },
      areaServed: { "@type": "Country", name: "Pakistan" },
      sameAs: SOCIAL.map((s) => s.url),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: BRAND,
      alternateName: [BRAND_FULL, "Cow Sync"],
      url: SITE_URL,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

/** Serialised for a <script type="application/ld+json">, with "<" escaped. */
export const ORG_JSON_LD_HTML = JSON.stringify(ORG_JSON_LD).replace(/</g, "\\u003c");
