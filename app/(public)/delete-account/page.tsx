import type { Metadata } from "next";
import PageHero from "@/components/public/PageHero";
import SiteFooter from "@/components/public/SiteFooter";
import { FieldBg } from "@/components/public/art";
import { DeleteArt } from "@/components/public/illustrations/Panels";
import { Icon } from "@/components/public/Icon";
import DeleteRequestForm from "@/components/public/pages/DeleteRequestForm";
import { i18nMeta } from "@/lib/i18n/meta";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = i18nMeta("en", "/delete-account", { title: "Delete your account", description: "How to delete your CowSync account and its data, in the app or with a request from this page, and what we keep." });

/** Account deletion for the CowSync app and website (the Play Store data deletion link). */
export default function DeleteAccountPage() {
  const t = getT();
  // Where each role finds it in the app; the words match the app's own screens.
  const inApp: [string, string][] = [
    [t("Open Account"), t("Customers: the Account tab. Shop owners: More. Farmers: tap your photo on Home.")],
    [t("Tap Legal and your data"), t("Under Help, near the end of the list.")],
    [t("Tap Delete my account"), t("Read what is removed, then send the request.")],
  ];
  return (
    <main className="p3">
      <PageHero kicker={t("Your account")} title={t("Delete your CowSync account")} sub={t("Ask for your account and its data to be removed, in the app or from this page. We confirm with you by email first.")} seed={11} h={420} />
      <div className="dk">
        <FieldBg h={1300} seed={12} every={480} />
        <div className="lay">
          <div className="wrap contact-grid">
            <div className="contact-side">
              <div className="contact-art" aria-hidden="true">
                <DeleteArt />
              </div>
              <section className="card contact-card del-card" aria-labelledby="del-app">
                <h2 id="del-app" className="del-h">{t("In the CowSync app")}</h2>
                <ol className="del-steps">
                  {inApp.map(([b, p], i) => (
                    <li key={b} className="crow"><span className="del-num" aria-hidden="true">{i + 1}</span><div><b>{b}</b><p className="small muted">{p}</p></div></li>
                  ))}
                </ol>
              </section>
              <section className="card contact-card del-card" aria-labelledby="del-what">
                <h2 id="del-what" className="del-h">{t("What happens to your data")}</h2>
                <div className="crow"><Icon name="trash" size={18} /><div><b>{t("Removed within 30 days")}</b><p className="small muted">{t("Your profile, photos, farms, cows and their records, shops and products, addresses, saved items and reviews.")}</p></div></div>
                <div className="crow"><Icon name="lock" size={18} /><div><b>{t("Kept only where the law says")}</b><p className="small muted">{t("Order, sales, payment and device records, without your name, phone or email.")}</p></div></div>
                <div className="crow"><Icon name="file" size={18} /><div><b>{t("Want a copy first?")}</b><p className="small muted">{t("Download your data in the app, under Legal and your data, before you ask.")}</p></div></div>
              </section>
            </div>
            <div className="card paper contact-paper">
              <DeleteRequestForm />
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
