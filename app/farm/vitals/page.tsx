import type { Metadata } from "next";
import { Suspense } from "react";
import { VitalsPage } from "@/components/farm/VitalsPage";

export const metadata: Metadata = { title: "Live vitals" };

export default function Page() {
  return (
    <Suspense>
      <VitalsPage />
    </Suspense>
  );
}
