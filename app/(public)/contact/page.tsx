import type { Metadata } from "next";
// import { levels } from "@/lib/illustration"; (previous contact art)
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
// import { Dial, Fence, Herd, Topo } from "@/components/public/art"; (previous contact art)
import { FieldBg } from "@/components/public/art";
import { ContactArt } from "@/components/public/illustrations/Panels";
import { Icon } from "@/components/public/Icon";
import { PRICES_ANNOUNCED } from "@/lib/plans";
import ContactForm from "@/components/public/pages/ContactForm";
import { i18nMeta } from "@/lib/i18n/meta";
import { getT } from "@/lib/i18n/server";

// export const metadata: Metadata = { alternates: { canonical: "/contact" }, title: "Contact us", description: "Questions about collars, pricing or your account. A person replies by email within one working day." };
export const metadata: Metadata = i18nMeta("en", "/contact", { title: "Contact us", description: "Questions about collars, pricing or your account. A person replies by email within one working day." });

const PLAN_IDS = ["Standard", "Business"];

// Next 14 form: export default function ContactPage({ searchParams }: { searchParams: { topic?: string; plan?: string; period?: string } }) {
export default async function ContactPage(props: { searchParams: Promise<{ topic?: string; plan?: string; period?: string }> }) {
  const t = getT();
  const searchParams = await props.searchParams; // Next 15: searchParams are a Promise
  // Coming from a pricing card: pre-fill the topic and the plan. Only known values are used.
  const plan = PLAN_IDS.includes(searchParams.plan || "") ? searchParams.plan : undefined;
  const period = searchParams.period === "yearly" ? "yearly" : "monthly";
  // const preset = searchParams.topic === "pricing" ? { topic: "Pricing and plans", message: !plan ? "" : PRICES_ANNOUNCED ? `I'd like the ${plan} plan, billed ${period}. ` : `I'd like to know more about the ${plan} plan. ` } : undefined;
  // The topic stays English (it is the form's value); the starting message is in the visitor's language.
  const preset = searchParams.topic === "pricing" ? { topic: "Pricing and plans", message: !plan ? "" : PRICES_ANNOUNCED ? t("I’d like the {plan} plan, billed {period}. ", { plan: t(plan), period: t(period) }) : t("I’d like to know more about the {plan} plan. ", { plan: t(plan) }) } : undefined;
  return (
    <main className="p3">
      <PageHero kicker={t("Contact us")} title={t("How can we help?")} sub={t("Questions about collars, pricing or your account. A person replies by email within one working day.")} seed={6} h={420} />
      <div className="dk">
        <FieldBg h={1200} seed={8} every={480} />
        <div className="lay">
          <div className="wrap contact-grid">
            <div className="contact-side">
              <div className="contact-art" aria-hidden="true">
                <ContactArt />
                {/* Previous art (fence and herd on a dial), switched off:
                <Topo w={500} h={360} hills={[[330, 150, 1.1, 110], [80, 320, 0.8, 120]]} levels={levels(12, 0.1, 0.09)} step={10}>
                  <Dial cx={250} cy={180} r={130} ticks={100} major={10} color="rgba(214,240,226,.18)" nodes={3} />
                  <Fence cx={250} cy={180} R={92} seed={9} />
                  <Herd cx={250} cy={180} n={14} c={14} />
                </Topo> */}
              </div>
              <div className="card contact-card">
                <div className="crow"><Icon name="phone" size={18} /><div><b>{t("Phone")}</b><p className="small muted"><a href="tel:+923367261108" className="ltr">+92 336 7261108</a> · {t("Mon to Sat, 9:00 to 18:00")}</p></div></div>
                <div className="crow"><Icon name="mail" size={18} /><div><b>{t("Email")}</b><p className="small muted">{t("Use the form. We reply to the address you give us.")}</p></div></div>
                <div className="crow"><Icon name="pin" size={18} /><div><b>{t("Address")}</b><p className="small muted">{/* {t("Islamabad, Pakistan · farm visits across Punjab")} */}{t("Lahore, Pakistan · farm visits across Punjab")}</p></div></div>
              </div>
            </div>
            <div className="card paper contact-paper">
              <ContactForm preset={preset} />
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
