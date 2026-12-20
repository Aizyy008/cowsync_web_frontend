// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { ActivityPage } from "@/components/farm/ActivityPage";

// export const metadata: Metadata = { title: "Activity" };
export const generateMetadata = () => titled(tk("Activity"));

export default function Page() {
  return (
    <Suspense>
      <ActivityPage />
    </Suspense>
  );
}
