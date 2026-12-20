// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import Plans from "@/components/admin/pages/Plans";

// export const metadata: Metadata = { title: "Plans & devices" };
export const generateMetadata = () => titled(tk("Plans & devices"));

export default function Page() {
  return (
    <Suspense>
      <Plans />
    </Suspense>
  );
}
