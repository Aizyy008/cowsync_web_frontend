import Link from "next/link";
import { BRAND_FULL } from "@/lib/brand";

const COLS: [string, [string, string][]][] = [
  ["Product", [["Collars and vitals", "/#features"], ["Geofencing", "/#features"], ["Plans", "/#pricing"], ["How it works", "/how-it-works"]]],
  ["Company", [["About", "/about"], ["Blog", "/blog"], ["Contact", "/contact"]]],
  ["Account", [["Sign in", "/login"], ["Create a farm", "/signup"], ["Forgot password", "/forgot-password"]]],
  ["Legal", [["Terms of use", "/terms"], ["Privacy policy", "/privacy"], ["Data and security", "/security"]]],
];

export default function SiteFooter() {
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
            <p>{BRAND_FULL}. Collars, an app and a dashboard that work together.</p>
            <p className="foot-slogan">Know before it shows.</p>
          </div>
          {COLS.map(([title, items]) => (
            <nav key={title} aria-label={title} className="foot-col">
              <b>{title}</b>
              {items.map(([n, h]) => (
                <Link key={n} href={h}>{n}</Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="foot-bar">
          <span>© {new Date().getFullYear()} CowSync. All rights reserved.</span>
          <span>Made in Islamabad, Pakistan</span>
        </div>
      </div>
    </footer>
  );
}
