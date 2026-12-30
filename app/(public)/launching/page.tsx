import type { Metadata } from "next";
import Link from "next/link";
import LangSwitch from "@/components/i18n/LangSwitch";
import LaunchArt from "@/components/public/launching/LaunchArt";
import { Icon } from "@/components/public/Icon";
import { BRAND, BRAND_DESCRIPTION, BRAND_FULL, BRAND_TITLE, SOCIAL } from "@/lib/brand";
import { ORG_JSON_LD_HTML } from "@/lib/jsonld";
import { localHref, tk } from "@/lib/i18n";
import { i18nMeta } from "@/lib/i18n/meta";
import { getLang, getT } from "@/lib/i18n/server";

/**
 * Shown at "/" while the website is paused (Admin → Settings → Website); middleware.ts rewrites "/" here.
 * Visitors never open /launching directly (it redirects home); admins may, to preview it.
 * Same title, description, canonical and structured data as the home page, so search keeps the brand.
 */
// export const metadata: Metadata = {
//   title: { absolute: BRAND_TITLE },
//   description: BRAND_DESCRIPTION,
//   alternates: { canonical: "/" },
// };
// Canonical and hreflang point at "/" (and "/ur"), the URLs this page is shown at.
export const metadata: Metadata = i18nMeta("en", "/", { title: { absolute: BRAND_TITLE }, description: BRAND_DESCRIPTION });

const PARTS = [
  { icon: "activity", label: tk("Health collars") },
  { icon: "phone", label: tk("Phone app") },
  { icon: "dashboard", label: tk("Farm dashboard") },
];

/** The pages that stay open while paused (OPEN_WHILE_PAUSED), linked so visitors and search engines can reach them. */
const LEGAL: [string, string][] = [
  [tk("Terms of use"), "/terms"],
  [tk("Privacy policy"), "/privacy"],
  [tk("Data and security"), "/security"],
  [tk("Delete your account"), "/delete-account"],
];

export default function LaunchingPage() {
  const t = getT();
  const lang = getLang();
  return (
    <main id="main" className="lx">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_JSON_LD_HTML }} />
      <header className="lx-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={40} height={40} />
        <b>{BRAND}</b>
        <LangSwitch dark />
      </header>
      <div className="lx-body">
        <section className="lx-copy" aria-labelledby="lx-h">
          <p className="lx-eyebrow">
            <span className="lx-dot" aria-hidden="true" />
            {t("Launching soon in Pakistan")}
          </p>
          <h1 id="lx-h">{t("Something great is growing in the field.")}</h1>
          <p className="lx-full" lang="en" dir="ltr">{BRAND_FULL}</p>
          <p className="lx-lead">
            {t("Smart collars that watch every cow, an app in English and Urdu, and a dashboard that spots trouble before it shows. We are putting on the final touches.")}
          </p>
          <ul className="lx-parts" aria-label={t("What is coming")}>
            {PARTS.map((p) => (
              <li key={p.label}>
                <Icon name={p.icon} size={16} />
                {t(p.label)}
              </li>
            ))}
          </ul>
          <nav className="lx-follow" aria-label={t("Follow the launch")}>
            <span>{t("Follow the launch")}</span>
            {SOCIAL.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me"
                aria-label={t("CowSync on {site} (opens in a new tab)", { site: s.name })}>
                <Icon name={s.id} size={16} />
                <span lang="en" dir="ltr">{s.name}</span>
              </a>
            ))}
          </nav>
        </section>
        <div className="lx-art">
          <LaunchArt />
        </div>
      </div>
      <nav className="lx-legal" aria-label={t("Legal")}>
        {LEGAL.map(([label, path]) => (
          <Link key={path} href={localHref(lang, path)} prefetch={false}>{t(label)}</Link>
        ))}
      </nav>
    </main>
  );
}
