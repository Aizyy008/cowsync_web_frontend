// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import Activity from "@/components/admin/pages/Activity";

// export const metadata: Metadata = { title: "Activity log" };
export const generateMetadata = () => titled(tk("Activity log"));

export default function Page() {
  return (
    <Suspense>
      <Activity />
    </Suspense>
  );
}
