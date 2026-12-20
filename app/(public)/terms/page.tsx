import type { Metadata } from "next";
import LegalPage from "@/components/public/legal/LegalPage";
import { i18nMeta } from "@/lib/i18n/meta";

// export const metadata: Metadata = { alternates: { canonical: "/terms" }, title: "Terms of use", description: "The rules for using CowSync: accounts, plans, health alerts, the marketplace and payments." };
export const metadata: Metadata = i18nMeta("en", "/terms", { title: "Terms of use", description: "The rules for using CowSync: accounts, plans, health alerts, the marketplace and payments." });

export default function Page() {
  return <LegalPage doc="terms" />;
}
