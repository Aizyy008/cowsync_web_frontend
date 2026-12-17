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

export const metadata: Metadata = { alternates: { canonical: "/how-it-works" },
  title: "How it works",
  description: "How CowSync works for farmers, dairy shop owners and customers: smart collars, early alerts, fences, milk records and a marketplace for fresh dairy.",
};

const PEOPLE: [string, string, string][] = [
  ["farmer", "Farmer", "cow"],
  ["shop-owner", "Shop owner", "store"],
  ["customer", "Customer", "cart"],
];

const GIVES = [
  {
    id: "farmer", short: "farmers", who: "Farmer", icon: "cow", where: "Mobile app and this website",
    line: "You own the cows. CowSync watches their health and keeps your records.",
    gets: ["Smart collars with live vitals", "Alerts when vital signs look abnormal", "Farms, cows and milk records", "Fences, medicines and vets nearby"],
  },
  {
    id: "shop-owner", short: "shop owners", who: "Dairy shop owner", icon: "store", where: "Mobile app",
    line: "You sell dairy. CowSync puts your shop in front of families nearby.",
    gets: ["Your shop with products and prices", "Discount codes for set dates", "Orders from new to completed", "Sales and purchases ledger"],
  },
  {
    id: "customer", short: "customers", who: "Customer", icon: "cart", where: "Mobile app",
    line: "You buy dairy. CowSync shows the shops near you and brings the order home.",
    gets: ["Dairy shops near you", "Wishlist, cart and discount codes", "Pay by card or cash on delivery", "Track the order, then rate the shop"],
  },
];

/** Where each person works. Matches the product: the web is for farmers and the CowSync team. */
const MATRIX: [string, string, boolean, boolean, string][] = [
  ["Farmer", "cow", true, true, "On this website or in the app"],
  ["Shop owner", "store", false, true, "In the CowSync app"],
  ["Customer", "cart", false, true, "In the CowSync app"],
  ["CowSync admin", "shield", true, false, "Created by the CowSync team"],
];

export default function HowItWorks() {
  return (
    <main className="p3">
      <PageHero
        kicker="How it works"
        seed={6}
        h={560}
        title={<>What CowSync does, and{" "}<span className="hl">how<Underline w={150} /></span> it works</>}
        sub="CowSync helps three kinds of people. Farmers keep their cows healthy with smart collars. Dairy shops sell to families nearby. Customers order fresh dairy to their door."
      >
        <nav className="how-pills" aria-label="Jump to a journey">
          {PEOPLE.map(([id, label, icon]) => (
            <a key={id} href={`#${id}`}><Icon name={icon} size={16} />{label}</a>
          ))}
        </nav>
      </PageHero>

      <div className="dk">
        <FieldBg h={6200} seed={6} every={600} />
        <div className="lay">
          <section className="wrap sec" aria-labelledby="give-h">
            <div className="sh">
              <div>
                <span className="kicker">What CowSync gives you</span>
                <h2 className="h2-3" id="give-h">Three people, three different jobs</h2>
              </div>
              <p className="lead3 lead-sm sh-note">Pick the one that sounds like you. Each has its own tools, and you only see what is yours.</p>
            </div>
            <div className="bento">
              {GIVES.map((g) => (
                <article key={g.id} className={`tile span4 give give-${g.id}`}>
                  <div className="give-top">
                    <span className="give-ic"><Icon name={g.icon} size={24} /></span>
                    <div>
                      <h3>{g.who}</h3>
                      <span className="give-where">{g.where}</span>
                    </div>
                  </div>
                  <p className="give-line">{g.line}</p>
                  <ul>
                    {g.gets.map((x) => <li key={x}><Icon name="check" size={16} />{x}</li>)}
                  </ul>
                  <a className="give-link" href={`#${g.id}`}>How it works for {g.short}<Icon name="down" size={16} /></a>
                </article>
              ))}
            </div>
          </section>

          <section className="wrap sec" aria-labelledby="sys-h">
            <div className="sh">
              <div>
                <span className="kicker">How the pieces connect</span>
                <h2 className="h2-3" id="sys-h">Two loops, one platform</h2>
              </div>
              <p className="lead3 lead-sm sh-note">Herd care runs between the collar and the farmer. The marketplace runs between dairy shops and customers. They meet only in CowSync: collar data never goes to shops or customers.</p>
            </div>
            <div className="sys">
              <SystemWide />
              <SystemTall />
              <div className="sys-legend">
                {([["Herd care", "herd", HERD_LOOP], ["Marketplace", "market", MARKET_LOOP]] as const).map(([name, cls, loop]) => (
                  <div key={name} className={`sys-col ${cls}`}>
                    <b>{name}</b>
                    <ol>
                      {loop.map((o) => <li key={o.title}><span>{o.n}</span><div><b>{o.title}</b><small>{o.sub}</small></div></li>)}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <Journey
            id="farmer"
            kicker="How it works for farmers"
            title={<>Know before it shows</>}
            where={[{ icon: "phone2", label: "Mobile app" }, { icon: "monitor", label: "Web dashboard" }]}
            intro="Farmers run their herd from the phone in the field and from the dashboard at home. The same sign-in works in both places."
            facts={["Farms, cows and milk records in one place", "Live vitals and early health alerts", "Fences, medicines and vets nearby", "Reports you can download any time"]}
            portrait={<PortraitFarmer />}
            steps={[
              { title: "Create your farm", text: "Sign up on this website or in the app, then pin your farm on the map.", art: <ArtPin /> },
              { title: "Add cows and clip on collars", text: "Add each cow with breed, age and weight, then link a collar. No wiring to install.", art: <ArtCollars /> },
              { title: "Watch live vitals", text: "Temperature, heart rate, oxygen and movement update every five seconds.", art: <ArtVitals /> },
              { title: "Get alerts early", text: "When a reading stays outside the normal range, CowSync tells you so you can call a vet. It does not name a disease. A photo skin check for lumpy skin disease runs in the app.", art: <ArtSeverity />, tag: "Photo skin check returning soon" },
              { title: "Fences, milk and care", text: "Draw a fence and get told when a cow leaves it. Compare milk with the expected curve, and find the right medicine and a vet nearby.", art: <ArtCare /> },
            ]}
          />

          <section className="wrap sec" aria-labelledby="fence-story-h">
            <div className="sh">
              <div>
                <span className="kicker">A fence alert, start to finish</span>
                <h2 className="h2-3" id="fence-story-h">When a cow wanders off</h2>
              </div>
              <p className="lead3 lead-sm sh-note">Six moments from a cow leaving the fence to the alert clearing.</p>
            </div>
            <Story steps={GEOFENCE_STEPS} label="A fence alert in six steps" />
          </section>

          <Journey
            id="shop-owner"
            kicker="How it works for dairy shop owners"
            title={<>Sell fresh dairy to your neighbourhood</>}
            where={[{ icon: "phone2", label: "Mobile app" }]}
            intro="Dairy shops run their whole counter from the CowSync app: products, discounts, orders and the monthly books."
            facts={["Open or close your shop with one tap", "Products, stock and discount codes", "Every order from new to completed", "Sales and purchases, month by month"]}
            portrait={<PortraitShop />}
            steps={[
              { title: "Open your shop", text: "Create your shop in the app and set it open or closed.", art: <ArtShopOpen /> },
              { title: "List products and offers", text: "Add milk, yoghurt, ghee and more with quantity, unit and price. Run discount codes for set dates.", art: <ArtProducts /> },
              { title: "Process orders", text: "Move each order from pending to processing, shipped, delivered and completed. The customer sees every change.", art: <ArtTrack at={1} /> },
              { title: "Keep the books", text: "Record sales and purchases and see them side by side each month, with ratings and feedback from customers.", art: <ArtLedger /> },
            ]}
          />

          <Journey
            id="customer"
            kicker="How it works for customers"
            title={<>Fresh milk from a shop near you</>}
            where={[{ icon: "phone2", label: "Mobile app" }]}
            intro="Families find dairy shops nearby, order in a few taps and follow the order to the door."
            facts={["Shops near you, with ratings", "Wishlist, cart and discount codes", "Pay by card or cash on delivery", "Order tracking and receipts"]}
            portrait={<PortraitCustomer />}
            steps={[
              { title: "Find a shop nearby", text: "Browse dairy shops around you and search their products.", art: <ArtNearby /> },
              { title: "Fill your cart", text: "Save favourites to a wishlist, add items to the cart and apply a discount code.", art: <ArtCart /> },
              { title: "Pay your way", text: "Pay by card through Stripe, or choose cash on delivery.", art: <ArtPay /> },
              { title: "Track and rate", text: "Follow the order until it arrives, then rate the shop and leave feedback.", art: <ArtTrack at={3} stars /> },
            ]}
          />

          <section className="wrap sec" aria-labelledby="order-story-h">
            <div className="sh">
              <div>
                <span className="kicker">One order, start to finish</span>
                <h2 className="h2-3" id="order-story-h">From the shop counter to the door</h2>
              </div>
              <p className="lead3 lead-sm sh-note">What happens between a tap in the app and fresh milk at home, for the customer and the shop at the same time.</p>
            </div>
            <Story steps={ORDER_STEPS} label="An order in six steps" />
          </section>

          <section className="wrap sec" aria-labelledby="where-h">
            <div className="sh">
              <div>
                <span className="kicker">Where each person works</span>
                <h2 className="h2-3" id="where-h">The website is for farmers</h2>
              </div>
              <p className="lead3 lead-sm sh-note">Shop owners and customers use the CowSync app, so their accounts are created there. One sign-in then works everywhere they can use it.</p>
            </div>
            <div className="tile how-matrix">
              <table>
                <caption className="sr">Where each kind of account works and signs up</caption>
                <thead>
                  <tr><th scope="col">Account</th><th scope="col">Website</th><th scope="col">Mobile app</th><th scope="col">Sign up</th></tr>
                </thead>
                <tbody>
                  {MATRIX.map(([who, icon, web, app, sign]) => (
                    <tr key={who}>
                      <th scope="row"><span className="thumb th32"><Icon name={icon} size={16} /></span>{who}</th>
                      <td>{web ? <span className="yes"><Icon name="check" size={16} />Yes</span> : <span className="no">No</span>}</td>
                      <td>{app ? <span className="yes"><Icon name="check" size={16} />Yes</span> : <span className="no">No</span>}</td>
                      <td>{sign}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="actions how-matrix-cta">
                <Link className="btn btn-hay" href="/signup">Create a farmer account</Link>
                {/* The header already says "Sign in"; this one names where it leads. */}
                <Link className="btn btn-ghostdark" href="/login">Open your dashboard</Link>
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
