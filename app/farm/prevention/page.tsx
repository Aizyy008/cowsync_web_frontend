import type { Metadata } from "next";
import { Suspense } from "react";
import { PreventionPage } from "@/components/farm/PreventionPage";

export const metadata: Metadata = { title: "Disease prevention" };

export default function Page() {
  return (
    <Suspense>
      <PreventionPage />
    </Suspense>
  );
}
