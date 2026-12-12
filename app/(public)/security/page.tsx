import type { Metadata } from "next";
import LegalPage from "@/components/public/legal/LegalPage";

export const metadata: Metadata = { alternates: { canonical: "/security" }, title: "Data and security", description: "How CowSync protects your farm data, and how to report a security issue." };

export default function Page() {
  return <LegalPage doc="security" />;
}
