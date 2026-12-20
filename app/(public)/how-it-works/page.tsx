import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
import { FieldBg, Underline } from "@/components/public/art";
import { Icon } from "@/components/public/Icon";
import { Cta } from "@/components/public/landing/Sections";
import Journey from "@/components/public/how/Journey";
import {
  ArtCare, ArtCart, ArtCollars, ArtLedger, ArtNearby, ArtPay, ArtPin, ArtProducts, ArtSeverity, ArtShopOpen, ArtTrack, ArtVitals,
  HERD_LOOP, MARKET_LOOP, PortraitCustomer, PortraitFarmer, PortraitShop, SystemTall, SystemWide,
} from "@/components/public/how/HowArt";
import { GEOFENCE_STEPS, ORDER_STEPS, Story } from "@/components/public/illustrations/Stories";
import { tk } from "@/lib/i18n";
import { i18nMeta } from "@/lib/i18n/meta";
import { getHref, getLang, getT } from "@/lib/i18n/server";

// export const metadata: Metadata = { alternates: { canonical: "/how-it-works" },
export const metadata: Metadata = i18nMeta("en", "/how-it-works", {
  title: "How it works",
  description: "How CowSync works for farmers, dairy shop owners and customers: smart collars, early alerts, fences, milk records and a marketplace for fresh dairy.",
});

const PEOPLE: [string, string, string][] = [
  ["farmer", tk("Farmer"), "cow"],
  ["shop-owner", tk("Shop owner"), "store"],
  ["customer", tk("Customer"), "cart"],
];

const GIVES = [
  {
    id: "farmer", short: "farmers", more: tk("How it works for farmers"), who: tk("Farmer"), icon: "cow", where: tk("Mobile app and this website"),
    line: tk("You own the cows. CowSync watches their health and keeps your records."),
    gets: [tk("Smart collars with live vitals"), tk("Alerts when vital signs look abnormal"), tk("Farms, cows and milk records"), tk("Fences, medicines and vets nearby")],
  },
  {
    id: "shop-owner", short: "shop owners", more: tk("How it works for shop owners"), who: tk("Dairy shop owner"), icon: "store", where: tk("Mobile app"),
    line: tk("You sell dairy. CowSync puts your shop in front of families nearby."),
    gets: [tk("Your shop with products and prices"), tk("Discount codes for set dates"), tk("Orders from new to completed"), tk("Sales and purchases ledger")],
  },
  {
    id: "customer", short: "customers", more: tk("How it works for customers"), who: tk("Customer"), icon: "cart", where: tk("Mobile app"),
    line: tk("You buy dairy. CowSync shows the shops near you and brings the order home."),
    gets: [tk("Dairy shops near you"), tk("Wishlist, cart and discount codes"), tk("Pay by card or cash on delivery"), tk("Track the order, then rate the shop")],
  },
];

/** Where each person works. Matches the product: the web is for farmers and the CowSync team. */
const MATRIX: [string, string, boolean, boolean, string][] = [
  [tk("Farmer"), "cow", true, true, tk("On this website or in the app")],
  [tk("Shop owner"), "store", false, true, tk("In the CowSync app")],
  [tk("Customer"), "cart", false, true, tk("In the CowSync app")],
  [tk("CowSync admin"), "shield", true, false, tk("Created by the CowSync team")],
];

export default function HowItWorks() {
  const t = getT();
  const ur = getLang() === "ur";
  const href = getHref();
  return (
    <main className="p3">
      <PageHero
        kicker={t("How it works")}
        seed={6}
        h={560}
        // The underlined word sits in a different place in each language, so each has its own line.
        title={ur
          ? <>CowSync کیا کرتا ہے، اور{" "}<span className="hl">کیسے<Underline w={110} /></span>{" "}کام کرتا ہے</>
          : <>What CowSync does, and{" "}<span className="hl">how<Underline w={150} /></span> it works</> /* i18n-ignore: English line */}
        sub={t("CowSync helps three kinds of people. Farmers keep their cows healthy with smart collars. Dairy shops sell to families nearby. Customers order fresh dairy to their door.")}
      >
        <nav className="how-pills" aria-label={t("Jump to a journey")}>
          {PEOPLE.map(([id, label, icon]) => (
            <a key={id} href={`#${id}`}><Icon name={icon} size={16} />{t(label)}</a>
          ))}
        </nav>
      </PageHero>

      <div className="dk">
        <FieldBg h={6200} seed={6} every={600} />
        <div className="lay">
          <section className="wrap sec" aria-labelledby="give-h">
            <div className="sh">
              <div>
                <span className="kicker">{t("What CowSync gives you")}</span>
                <h2 className="h2-3" id="give-h">{t("Three people, three different jobs")}</h2>
              </div>
              <p className="lead3 lead-sm sh-note">{t("Pick the one that sounds like you. Each has its own tools, and you only see what is yours.")}</p>
            </div>
            <div className="bento">
              {GIVES.map((g) => (
                <article key={g.id} className={`tile span4 give give-${g.id}`}>
                  <div className="give-top">
                    <span className="give-ic"><Icon name={g.icon} size={24} /></span>
                    <div>
                      <h3>{t(g.who)}</h3>
                      <span className="give-where">{t(g.where)}</span>
                    </div>
                  </div>
                  <p className="give-line">{t(g.line)}</p>
                  <ul>
                    {g.gets.map((x) => <li key={x}><Icon name="check" size={16} />{t(x)}</li>)}
                  </ul>
                  {/* <a className="give-link" href={`#${g.id}`}>How it works for {g.short}<Icon name="down" size={16} /></a> */}
                  <a className="give-link" href={`#${g.id}`}>{t(g.more)}<Icon name="down" size={16} /></a>
                </article>
              ))}
            </div>
          </section>

          <section className="wrap sec" aria-labelledby="sys-h">
            <div className="sh">
              <div>
                <span className="kicker">{t("How the pieces connect")}</span>
                <h2 className="h2-3" id="sys-h">{t("Two loops, one platform")}</h2>
              </div>
              <p className="lead3 lead-sm sh-note">{t("Herd care runs between the collar and the farmer. The marketplace runs between dairy shops and customers. They meet only in CowSync: collar data never goes to shops or customers.")}</p>
            </div>
            <div className="sys">
              <SystemWide />
              <SystemTall />
              <div className="sys-legend">
                {([[tk("Herd care"), "herd", HERD_LOOP], [tk("Marketplace"), "market", MARKET_LOOP]] as const).map(([name, cls, loop]) => (
                  <div key={name} className={`sys-col ${cls}`}>
                    <b>{t(name)}</b>
                    <ol>
                      {loop.map((o) => <li key={o.title}><span>{o.n}</span><div><b>{t(o.title)}</b><small>{t(o.sub)}</small></div></li>)}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <Journey
            id="farmer"
            kicker={t("How it works for farmers")}
            title={<>{t("Know before it shows")}</>}
            where={[{ icon: "phone2", label: t("Mobile app") }, { icon: "monitor", label: t("Web dashboard") }]}
            intro={t("Farmers run their herd from the phone in the field and from the dashboard at home. The same sign-in works in both places.")}
            facts={[t("Farms, cows and milk records in one place"), t("Live vitals and early health alerts"), t("Fences, medicines and vets nearby"), t("Reports you can download any time")]}
            portrait={<PortraitFarmer />}
            steps={[
              { title: t("Create your farm"), text: t("Sign up on this website or in the app, then pin your farm on the map."), art: <ArtPin /> },
              { title: t("Add cows and clip on collars"), text: t("Add each cow with breed, age and weight, then link a collar. No wiring to install."), art: <ArtCollars /> },
              { title: t("Watch live vitals"), text: t("Temperature, heart rate, oxygen and movement update every five seconds."), art: <ArtVitals /> },
              { title: t("Get alerts early"), text: t("When a reading stays outside the normal range, CowSync tells you so you can call a vet. It does not name a disease. A photo skin check for lumpy skin disease runs in the app."), art: <ArtSeverity />, tag: t("Photo skin check returning soon") },
              { title: t("Fences, milk and care"), text: t("Draw a fence and get told when a cow leaves it. Compare milk with the expected curve, and find the right medicine and a vet nearby."), art: <ArtCare /> },
            ]}
          />

          <section className="wrap sec" aria-labelledby="fence-story-h">
            <div className="sh">
              <div>
                <span className="kicker">{t("A fence alert, start to finish")}</span>
                <h2 className="h2-3" id="fence-story-h">{t("When a cow wanders off")}</h2>
              </div>
              <p className="lead3 lead-sm sh-note">{t("Six moments from a cow leaving the fence to the alert clearing.")}</p>
            </div>
            <Story steps={GEOFENCE_STEPS} label={t("A fence alert in six steps")} />
          </section>

          <Journey
            id="shop-owner"
            kicker={t("How it works for dairy shop owners")}
            title={<>{t("Sell fresh dairy to your neighbourhood")}</>}
            where={[{ icon: "phone2", label: t("Mobile app") }]}
            intro={t("Dairy shops run their whole counter from the CowSync app: products, discounts, orders and the monthly books.")}
            facts={[t("Open or close your shop with one tap"), t("Products, stock and discount codes"), t("Every order from new to completed"), t("Sales and purchases, month by month")]}
            portrait={<PortraitShop />}
            steps={[
              { title: t("Open your shop"), text: t("Create your shop in the app and set it open or closed."), art: <ArtShopOpen /> },
              { title: t("List products and offers"), text: t("Add milk, yoghurt, ghee and more with quantity, unit and price. Run discount codes for set dates."), art: <ArtProducts /> },
              { title: t("Process orders"), text: t("Move each order from pending to processing, shipped, delivered and completed. The customer sees every change."), art: <ArtTrack at={1} /> },
              { title: t("Keep the books"), text: t("Record sales and purchases and see them side by side each month, with ratings and feedback from customers."), art: <ArtLedger /> },
            ]}
          />

          <Journey
            id="customer"
            kicker={t("How it works for customers")}
            title={<>{t("Fresh milk from a shop near you")}</>}
            where={[{ icon: "phone2", label: t("Mobile app") }]}
            intro={t("Families find dairy shops nearby, order in a few taps and follow the order to the door.")}
            facts={[t("Shops near you, with ratings"), t("Wishlist, cart and discount codes"), t("Pay by card or cash on delivery"), t("Order tracking and receipts")]}
            portrait={<PortraitCustomer />}
            steps={[
              { title: t("Find a shop nearby"), text: t("Browse dairy shops around you and search their products."), art: <ArtNearby /> },
              { title: t("Fill your cart"), text: t("Save favourites to a wishlist, add items to the cart and apply a discount code."), art: <ArtCart /> },
              { title: t("Pay your way"), text: t("Pay by card through Stripe, or choose cash on delivery."), art: <ArtPay /> },
              { title: t("Track and rate"), text: t("Follow the order until it arrives, then rate the shop and leave feedback."), art: <ArtTrack at={3} stars /> },
            ]}
          />

          <section className="wrap sec" aria-labelledby="order-story-h">
            <div className="sh">
              <div>
                <span className="kicker">{t("One order, start to finish")}</span>
                <h2 className="h2-3" id="order-story-h">{t("From the shop counter to the door")}</h2>
              </div>
              <p className="lead3 lead-sm sh-note">{t("What happens between a tap in the app and fresh milk at home, for the customer and the shop at the same time.")}</p>
            </div>
            <Story steps={ORDER_STEPS} label={t("An order in six steps")} />
          </section>

          <section className="wrap sec" aria-labelledby="where-h">
            <div className="sh">
              <div>
                <span className="kicker">{t("Where each person works")}</span>
                <h2 className="h2-3" id="where-h">{t("The website is for farmers")}</h2>
              </div>
              <p className="lead3 lead-sm sh-note">{t("Shop owners and customers use the CowSync app, so their accounts are created there. One sign-in then works everywhere they can use it.")}</p>
            </div>
            <div className="tile how-matrix">
              <table>
                <caption className="sr">{t("Where each kind of account works and signs up")}</caption>
                <thead>
                  <tr><th scope="col">{t("Account")}</th><th scope="col">{t("Website")}</th><th scope="col">{t("Mobile app")}</th><th scope="col">{t("Sign up")}</th></tr>
                </thead>
                <tbody>
                  {MATRIX.map(([who, icon, web, app, sign]) => (
                    <tr key={who}>
                      <th scope="row"><span className="thumb th32"><Icon name={icon} size={16} /></span>{t(who)}</th>
                      <td>{web ? <span className="yes"><Icon name="check" size={16} />{t("Yes")}</span> : <span className="no">{t("No")}</span>}</td>
                      <td>{app ? <span className="yes"><Icon name="check" size={16} />{t("Yes")}</span> : <span className="no">{t("No")}</span>}</td>
                      <td>{t(sign)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="actions how-matrix-cta">
                <Link className="btn btn-hay" href={href("/signup")}>{t("Create a farmer account")}</Link>
                {/* The header already says "Sign in"; this one names where it leads. */}
                <Link className="btn btn-ghostdark" href={href("/login")}>{t("Open your dashboard")}</Link>
              </div>
            </div>
          </section>

          <Cta />
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
