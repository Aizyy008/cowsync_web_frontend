// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { Farms } from "@/components/admin/pages/Records";

// export const metadata: Metadata = { title: "Farms" };
export const generateMetadata = () => titled(tk("Farms"));

export default function Page() {
  return (
    <Suspense>
      <Farms />
    </Suspense>
  );
}
