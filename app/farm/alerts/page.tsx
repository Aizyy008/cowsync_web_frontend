import type { Metadata } from "next";
import { Suspense } from "react";
import { AlertsPage } from "@/components/farm/AlertsPage";

export const metadata: Metadata = { title: "Alerts" };

export default function Page() {
  return (
    <Suspense>
      <AlertsPage />
    </Suspense>
  );
}
