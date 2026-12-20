// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { VitalsPage } from "@/components/farm/VitalsPage";

// export const metadata: Metadata = { title: "Live vitals" };
export const generateMetadata = () => titled(tk("Live vitals"));

export default function Page() {
  return (
    <Suspense>
      <VitalsPage />
    </Suspense>
  );
}
