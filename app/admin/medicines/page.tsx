// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { Medicines } from "@/components/admin/pages/Records";

// export const metadata: Metadata = { title: "Medicines" };
export const generateMetadata = () => titled(tk("Medicines"));

export default function Page() {
  return (
    <Suspense>
      <Medicines />
    </Suspense>
  );
}
