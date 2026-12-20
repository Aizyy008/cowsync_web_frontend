// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import Reports from "@/components/admin/pages/Reports";

// export const metadata: Metadata = { title: "Reports" };
export const generateMetadata = () => titled(tk("Reports"));

export default function Page() {
  return (
    <Suspense>
      <Reports />
    </Suspense>
  );
}
