// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import CowsPage from "@/components/farm/CowsPage";

// export const metadata: Metadata = { title: "Cows" };
export const generateMetadata = () => titled(tk("Cows"));

export default function Page() {
  return (
    <Suspense>
      <CowsPage />
    </Suspense>
  );
}
