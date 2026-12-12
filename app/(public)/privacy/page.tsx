import type { Metadata } from "next";
import LegalPage from "@/components/public/legal/LegalPage";

export const metadata: Metadata = { alternates: { canonical: "/privacy" }, title: "Privacy policy", description: "What CowSync collects, why, who we share it with and the choices you have." };

export default function Page() {
  return <LegalPage doc="privacy" />;
}
