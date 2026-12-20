// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import Support from "@/components/admin/pages/Support";

// export const metadata: Metadata = { title: "Support queries" };
export const generateMetadata = () => titled(tk("Support queries"));

export default function Page() {
  return (
    <Suspense>
      <Support />
    </Suspense>
  );
}
