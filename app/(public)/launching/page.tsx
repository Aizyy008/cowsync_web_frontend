import type { Metadata } from "next";
import LaunchArt from "@/components/public/launching/LaunchArt";
import { Icon } from "@/components/public/Icon";
import { BRAND, BRAND_DESCRIPTION, BRAND_FULL, BRAND_TITLE } from "@/lib/brand";
import { ORG_JSON_LD_HTML } from "@/lib/jsonld";

/**
 * Shown at "/" while the website is paused (Admin → Settings → Website); middleware.ts rewrites "/" here.
 * Visitors never open /launching directly (it redirects home); admins may, to preview it.
 * Same title, description, canonical and structured data as the home page, so search keeps the brand.
 */
export const metadata: Metadata = {
  title: { absolute: BRAND_TITLE },
  description: BRAND_DESCRIPTION,
  alternates: { canonical: "/" },
};

const PARTS = [
  { icon: "activity", label: "Health collars" },
  { icon: "phone", label: "Phone app" },
  { icon: "dashboard", label: "Farm dashboard" },
];

export default function LaunchingPage() {
  return (
    <main id="main" className="lx">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_JSON_LD_HTML }} />
      <header className="lx-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={40} height={40} />
        <b>{BRAND}</b>
      </header>
      <div className="lx-body">
        <section className="lx-copy" aria-labelledby="lx-h">
          <p className="lx-eyebrow">
            <span className="lx-dot" aria-hidden="true" />
            Launching soon in Pakistan
          </p>
          <h1 id="lx-h">Something great is growing in the field.</h1>
          <p className="lx-full">{BRAND_FULL}</p>
          <p className="lx-lead">
            Smart collars that watch every cow, an app in English and Urdu, and a dashboard that spots trouble before it shows. We are putting on the final touches.
          </p>
          <ul className="lx-parts" aria-label="What is coming">
            {PARTS.map((p) => (
              <li key={p.label}>
                <Icon name={p.icon} size={16} />
                {p.label}
              </li>
            ))}
          </ul>
        </section>
        <div className="lx-art">
          <LaunchArt />
        </div>
      </div>
    </main>
  );
}
