// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import Settings from "@/components/admin/pages/Settings";

// export const metadata: Metadata = { title: "Settings" };
export const generateMetadata = () => titled(tk("Settings"));

export default function Page() {
  return (
    <Suspense>
      <Settings />
    </Suspense>
  );
}
