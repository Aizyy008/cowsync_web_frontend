import Link from "next/link";
import { BRAND_FULL, SOCIAL } from "@/lib/brand";
import { Icon } from "@/components/public/Icon";
import { localHref, tk } from "@/lib/i18n";
import { getLang, getT } from "@/lib/i18n/server";

const COLS: [string, [string, string][]][] = [
  [tk("Product"), [[tk("Collars and vitals"), "/#features"], [tk("Geofencing"), "/#features"], [tk("Plans"), "/#pricing"], [tk("How it works"), "/how-it-works"]]],
  [tk("Company"), [[tk("About"), "/about"], [tk("Blog"), "/blog"], [tk("Contact"), "/contact"]]],
  [tk("Account"), [[tk("Sign in"), "/login"], [tk("Create a farm"), "/signup"], [tk("Forgot password"), "/forgot-password"]]],
  // [tk("Legal"), [[tk("Terms of use"), "/terms"], [tk("Privacy policy"), "/privacy"], [tk("Data and security"), "/security"]]],
  [tk("Legal"), [[tk("Terms of use"), "/terms"], [tk("Privacy policy"), "/privacy"], [tk("Data and security"), "/security"], [tk("Delete your account"), "/delete-account"]]],
];

export default function SiteFooter() {
  const t = getT();
  const lang = getLang();
  return (
    <footer className="foot3">
      <div className="wrap foot-in">
        <div className="foot-grid">
          <div className="foot-brand">
            <span className="foot-logo">
              <img src="/brand/logo.svg" alt="" width={38} height={38} />
              <b>CowSync</b>
            </span>
            {/* <p>Yield, navigation and care for dairy farms. Collars, an app and a dashboard that work together.</p> */}
            {/* <p>{BRAND_FULL}. Collars, an app and a dashboard that work together.</p> */}
            {/* The full name stays English in both languages: it is what the letters of CowSync stand for. */}
            <p><span lang="en" dir="ltr">{BRAND_FULL}</span>. {t("Collars, an app and a dashboard that work together.")}</p>
            <p className="foot-slogan">{t("Know before it shows.")}</p>
            <nav aria-label={t("CowSync on social media")} className="foot-social">
              {SOCIAL.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me"
                  aria-label={t("CowSync on {site} (opens in a new tab)", { site: s.name })} title={s.name}>
                  <Icon name={s.id} size={20} />
                </a>
              ))}
            </nav>
          </div>
          {COLS.map(([title, items]) => (
            <nav key={title} aria-label={t(title)} className="foot-col">
              <b>{t(title)}</b>
              {items.map(([n, h]) => (
                <Link key={n} href={localHref(lang, h)}>{t(n)}</Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="foot-bar">
          <span>{t("© {year} CowSync. All rights reserved.", { year: new Date().getFullYear() })}</span>
          {/* <span>{t("Made in Islamabad, Pakistan")}</span> */}
          <span>{t("Made in Lahore, Pakistan")}</span>
        </div>
      </div>
    </footer>
  );
}
