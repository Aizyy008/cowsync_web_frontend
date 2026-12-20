// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
// import { titled } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { cookieLang, getT } from "@/lib/i18n/server";
import Dashboard from "@/components/admin/pages/Dashboard";

// export const metadata: Metadata = { title: "Dashboard" };
// export const generateMetadata = () => titled(tk("Dashboard"));
// The layout's "%s · CowSync admin" template only reaches child pages, so this page (same segment) sets it in full.
export async function generateMetadata(): Promise<Metadata> {
  const t = getT(await cookieLang());
  return { title: { absolute: t("%s · CowSync admin").replace("%s", t(tk("Dashboard"))) } };
}

export default function Page() {
  return <Dashboard />;
}
