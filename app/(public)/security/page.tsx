import type { Metadata } from "next";
import LegalPage from "@/components/public/legal/LegalPage";
import { i18nMeta } from "@/lib/i18n/meta";

// export const metadata: Metadata = { alternates: { canonical: "/security" }, title: "Data and security", description: "How CowSync protects your farm data, and how to report a security issue." };
export const metadata: Metadata = i18nMeta("en", "/security", { title: "Data and security", description: "How CowSync protects your farm data, and how to report a security issue." });

export default function Page() {
  return <LegalPage doc="security" />;
}
