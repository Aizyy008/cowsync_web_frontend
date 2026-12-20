// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { Shops } from "@/components/admin/pages/Records";

// export const metadata: Metadata = { title: "Shops" };
export const generateMetadata = () => titled(tk("Shops"));

export default function Page() {
  return (
    <Suspense>
      <Shops />
    </Suspense>
  );
}
