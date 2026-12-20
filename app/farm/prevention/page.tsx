// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { PreventionPage } from "@/components/farm/PreventionPage";

// export const metadata: Metadata = { title: "Disease prevention" };
export const generateMetadata = () => titled(tk("Disease prevention"));

export default function Page() {
  return (
    <Suspense>
      <PreventionPage />
    </Suspense>
  );
}
