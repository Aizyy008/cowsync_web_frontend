import type { Metadata } from "next";
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
import { FieldBg } from "@/components/public/art";
import ContactStatus from "@/components/public/pages/ContactStatus";
import { getT } from "@/lib/i18n/server";

// Private to the sender: never indexed, and the link is not passed on to other sites.
export const metadata: Metadata = {
  title: "Message status",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Next 14 form: export default function ContactStatusPage({ params }: { params: { ref: string } }) {
export default async function ContactStatusPage(props: { params: Promise<{ ref: string }> }) {
  const t = getT();
  const params = await props.params; // Next 15: params are a Promise
  const ref = decodeURIComponent(params.ref || "").slice(0, 400);
  return (
    <main className="p3">
      <PageHero kicker={t("Support")} title={t("Message status")} sub={t("See where your message to CowSync is, from received to answered.")} seed={6} h={360} />
      <div className="dk">
        <FieldBg h={900} seed={8} every={480} />
        <div className="lay">
          <div className="wrap cst-wrap">
            <div className="card paper cst-paper">
              <ContactStatus refToken={ref} />
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
