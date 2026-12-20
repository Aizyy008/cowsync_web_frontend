import type { Metadata } from "next";
import Link from "next/link";
import { contours, ecg, f1, fencePath, levels, terrain } from "@/lib/illustration";
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
import { Dial, FieldBg, Herd, Topo } from "@/components/public/art";
import { Icon } from "@/components/public/Icon";
import { tk } from "@/lib/i18n";
import { i18nMeta } from "@/lib/i18n/meta";
import { getHref, getLang, getT } from "@/lib/i18n/server";

// export const metadata: Metadata = { alternates: { canonical: "/about" },
export const metadata: Metadata = i18nMeta("en", "/about", {
  // title: "About CowSync",
  title: { absolute: "About CowSync" },
  description: "The connected dairy farm, built for Pakistan’s herds: collars, an app and a dashboard that work together.",
});

const GAPS: [string, string, string, string][] = [
  ["file", tk("Records live in notebooks"), tk("One digital herd book"), tk("Cows, milk and treatments in one place you own, with reports you can download.")],
  ["thermo", tk("Illness is noticed days late"), tk("Warnings within hours"), tk("Collars watch temperature, heart rate and oxygen around the clock.")],
  ["fence", tk("Cattle stray on open land"), tk("Fences that call you"), tk("Draw a boundary on the map and get a push alert the moment a cow leaves it.")],
];

const VALUES: [string, string, string, string][] = [
  ["leaf", "herd", tk("Field-first"), tk("Designed for one hand, bright sun and patchy signal on the farm.")],
  ["heart", "alert", tk("Early care"), tk("Catch illness in hours, not days, and reach a vet before it spreads.")],
  ["store", "land", tk("Fair markets"), tk("Help farms and dairy shops sell directly to the families they feed.")],
];

const MILESTONES: [string, string, string][] = [
  // ["2023", "Research", "Worked with vets and farms around Islamabad to collect and label images of lumpy skin disease, FMD and mastitis."],
  ["2023", tk("Research"), tk("Visited dairy farms around Islamabad and studied why sick cows are noticed late.")],
  ["2024", tk("First release"), tk("Farmer, shop owner and customer apps launch with the web dashboard and the first IoT collars.")],
  ["2026", tk("CowSync 2.0"), tk("A new identity and a calmer, safer workspace for farmers and the operations team.")],
];

const LETTER = [
  tk("When I visited dairy farms around Islamabad, I kept hearing the same story. A cow stopped eating, the fever was noticed two days later, and by the time the vet arrived the milk had dropped and the treatment cost more than it should have. Nobody was careless. The signs simply came too late."),
  tk("CowSync exists to change that timing. Our collars watch every cow around the clock, the app turns readings into plain warnings, and a vet is close by. Records that lived in notebooks now live in one place that the farmer owns."),
  tk("We build this with farmers, not only for them. Every screen is tested in bright sun, on patchy signal, with one hand on a bucket. If something is hard to use, tell us. I read every message."),
];

function Mini({ kind }: { kind: "dial" | "ecg" | "map" | "shop" }) {
  if (kind === "dial")
    return (
      <svg viewBox="0 0 260 110" width="100%" aria-hidden="true">
        <Dial cx={130} cy={55} r={44} ticks={60} major={5} color="rgba(232,180,90,.45)" nodes={2} />
        <Dial cx={130} cy={55} r={30} ticks={40} major={4} color="rgba(214,240,226,.2)" className="ring3 rev" />
        <text x={130} y={60} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff" className="svg-display">5 s</text>
      </svg>
    );
  if (kind === "ecg")
    return (
      <svg viewBox="0 0 260 110" width="100%" aria-hidden="true">
        <path className="mdraw" pathLength={1} d={ecg(260, 110, 2.2, 74, 50)} fill="none" stroke="#7FD1AE" strokeWidth={2} />
      </svg>
    );
  if (kind === "map")
    return (
      <svg viewBox="0 0 260 110" width="100%" aria-hidden="true">
        {contours(terrain([[90, 50, 1, 50], [210, 80, 0.9, 50]]), 260, 110, levels(10, 0.1, 0.1), 8).map((p, k) => (
          <path key={k} d={p.d} fill="none" stroke={`rgba(214,240,226,${k % 3 === 0 ? 0.16 : 0.07})`} />
        ))}
        <path className="fence3" d={fencePath(130, 55, 50, 5)} />
        <Herd cx={130} cy={55} n={9} c={7} r={2.2} />
      </svg>
    );
  const bars: [number, string][] = [[38, "rgba(232,180,90,.35)"], [55, "rgba(232,180,90,.5)"], [70, "rgba(232,180,90,.7)"], [84, "#E8B45A"]];
  return (
    <svg viewBox="0 0 260 110" width="100%" aria-hidden="true">
      {bars.map(([v, c], k) => <rect key={k} className="mgrow" style={{ "--gi": k } as React.CSSProperties} x={20 + k * 58} y={f1(96 - v)} width={40} height={f1(v)} rx={5} fill={c} />)}
      <path d="M10 97H250" stroke="rgba(214,240,226,.2)" />
    </svg>
  );
}

const PARTS: [string, string, string, "dial" | "ecg" | "map" | "shop"][] = [
  [tk("Collar"), tk("Sensors on every cow"), tk("Temperature, movement, heart rate, oxygen and GPS, sent every five seconds."), "dial"],
  [tk("Farmer app"), tk("Warnings in plain words"), tk("Alerts, records and vets nearby, in a phone that fits a pocket."), "ecg"],
  [tk("Web dashboard"), tk("Land and herd at a glance"), tk("Fences, reports and history for owners and managers on a bigger screen."), "map"],
  [tk("Marketplace"), tk("Milk to nearby families"), tk("Shops and customers order fresh dairy from the CowSync app."), "shop"],
];

export default function AboutPage() {
  const t = getT();
  const ur = getLang() === "ur";
  const href = getHref();
  return (
    <main className="p3">
      <PageHero kicker={t("About CowSync")} title={t("The connected dairy farm, built for Pakistan’s herds")} sub={t("Collars, an app and a dashboard that work together, so farmers see their herd’s health, land and milk in one place and act before small problems become losses.")} seed={9} h={500} />
      <div className="dk">
        <FieldBg h={3600} seed={10} every={560} />
        <div className="lay">
          <section className="wrap sec">
            <div className="bento start">
              <div className="span5 sticky-col">
                <span className="kicker">{t("Why CowSync")}</span>
                <h2 className="h2-3">{t("Three gaps every dairy farm knows")}</h2>
                <p className="lead3 lead-sm">{t("Most small and mid-size farms run on memory and paper. CowSync closes the gaps that cost the most milk and the most cattle.")}</p>
              </div>
              <div className="col-right stack16">
                {GAPS.map(([i, before, after, d]) => (
                  <div key={after} className="tile gap-row">
                    <span className="thumb tone-land th44"><Icon name={i} size={20} /></span>
                    <div className="grow gap-tx">
                      <span className="gap-before"><span className="sr">{t("Before:")} </span>{t(before)}</span>
                      <b className="gap-after">{t(after)}</b>
                      <p>{t(d)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="wrap sec">
            <div className="sh">
              <div><span className="kicker">{t("Inside CowSync")}</span><h2 className="h2-3">{t("Four parts, one connected farm")}</h2></div>
              <Link className="btn btn-secondary" href={href("/#features")}>{t("See the product")}<Icon name="right" size={16} /></Link>
            </div>
            <div className="bento">
              {PARTS.map(([k, h, d, v]) => (
                <div key={k} className="tile span3">
                  <div className="tx"><span className="kicker">{t(k)}</span><h3>{t(h)}</h3><p>{t(d)}</p></div>
                  <div className="viz"><Mini kind={v} /></div>
                </div>
              ))}
            </div>
          </section>

          <section className="wrap sec">
            <div className="sh"><div><span className="kicker">{t("What we believe")}</span><h2 className="h2-3">{t("Three things guide every decision")}</h2></div></div>
            <div className="bento">
              {VALUES.map(([i, tn, h, d]) => (
                <div key={h} className="tile span4 value">
                  <span className={`thumb tone-${tn} th44`}><Icon name={i} size={22} /></span>
                  <h3>{t(h)}</h3>
                  <p>{t(d)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="wrap sec">
            <div className="bento start">
              <div className="span5 stack14">
                <span className="kicker">{t("Milestones")}</span>
                <h2 className="h2-3">{t("From a first prototype to working farms")}</h2>
                <div className="ms-art" aria-hidden="true">
                  <Topo w={500} h={260} hills={[[380, 120, 1.1, 90], [90, 200, 0.8, 90]]} levels={levels(12, 0.1, 0.09)} step={10}>
                    <path className="fence3" d={fencePath(250, 130, 80, 21)} />
                    <Herd cx={250} cy={130} n={13} c={13} />
                  </Topo>
                </div>
              </div>
              <ol className="col-right ms">
                {MILESTONES.map(([y, h, d]) => (
                  <li key={y}>
                    <div className="ms-rail"><span className="ms-dot" /><span className="ms-line" /></div>
                    <div className="ms-body"><span className="kicker">{y}</span><h3>{t(h)}</h3><p>{t(d)}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="wrap sec ceo-sec" aria-labelledby="ceo-h">
            <div className="tile glow ceo">
              <svg className="topo" viewBox="0 0 1184 720" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
                <Dial cx={1120} cy={700} r={220} ticks={140} major={10} color="rgba(232,180,90,.22)" />
                <Dial cx={1120} cy={700} r={300} ticks={180} major={15} color="rgba(214,240,226,.1)" className="ring3 rev" />
              </svg>
              <figure className="ceo-fig">
                <Topo w={400} h={500} hills={[[200, 150, 1.15, 120], [40, 460, 0.8, 120], [380, 420, 0.7, 110]]} levels={levels(13, 0.1, 0.08)} step={10} />
                <svg className="topo" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <Dial cx={200} cy={150} r={128} ticks={120} major={10} color="rgba(232,180,90,.45)" nodes={3} />
                  <Dial cx={200} cy={150} r={172} ticks={160} major={20} color="rgba(214,240,226,.14)" className="ring3 rev" />
                </svg>
                <img src="/brand/ceo.webp" width={820} height={920} alt={t("Aizan Ahmed, Founder and CEO of CowSync")} className="ceo-img" />
                <span className="ceo-fade" aria-hidden="true" />
              </figure>
              <div className="ceo-copy">
                <span className="kicker" id="ceo-h">{t("A message from our CEO")}</span>
                {ur ? (
                  // In Urdu script the line needs no translation under it.
                  <p className="ceo-slogan">وقت پہ خبر،<br />وقت پہ علاج۔</p>
                ) : (
                  <>
                    <p lang="ur-Latn" className="ceo-slogan">Waqt pe khabar,<br />waqt pe ilaaj.</p>{/* i18n-ignore: Roman Urdu brand line */}
                    <span className="ceo-tr">Early word, early care.</span>{/* i18n-ignore: English page only */}
                  </>
                )}
                {LETTER.map((p) => <p key={p.slice(0, 20)} className="ceo-p">{t(p)}</p>)}
                <div className="ceo-sign">
                  <img src="/brand/logo.svg" alt="" width={40} height={40} />
                  <span><b lang="en">Aizan Ahmed</b>{/* i18n-ignore: a name is written as its owner writes it */}<span>{t("Founder & CEO, CowSync")}</span></span>
                  <Link className="btn btn-hay" href={href("/contact")}><Icon name="mail" size={16} />{t("Write to us")}</Link>
                </div>
              </div>
            </div>
          </section>
          <div className="about-end" />
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
