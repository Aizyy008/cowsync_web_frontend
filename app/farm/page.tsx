// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import DashboardPage from "@/components/farm/DashboardPage";

// export const metadata: Metadata = { title: "Dashboard" };
export const generateMetadata = () => titled(tk("Dashboard"));

export default function Page() {
  return <DashboardPage />;
}
