import type { Metadata } from "next";
import LegalPage from "@/components/public/legal/LegalPage";
import { i18nMeta } from "@/lib/i18n/meta";

// export const metadata: Metadata = { alternates: { canonical: "/privacy" }, title: "Privacy policy", description: "What CowSync collects, why, who we share it with and the choices you have." };
export const metadata: Metadata = i18nMeta("en", "/privacy", { title: "Privacy policy", description: "What CowSync collects, why, who we share it with and the choices you have." });

export default function Page() {
  return <LegalPage doc="privacy" />;
}
