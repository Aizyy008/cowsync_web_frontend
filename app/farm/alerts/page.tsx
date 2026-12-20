// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { AlertsPage } from "@/components/farm/AlertsPage";

// export const metadata: Metadata = { title: "Alerts" };
export const generateMetadata = () => titled(tk("Alerts"));

export default function Page() {
  return (
    <Suspense>
      <AlertsPage />
    </Suspense>
  );
}
