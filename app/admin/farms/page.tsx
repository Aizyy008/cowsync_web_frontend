import type { Metadata } from "next";
import { Suspense } from "react";
import { Farms } from "@/components/admin/pages/Records";

export const metadata: Metadata = { title: "Farms" };

export default function Page() {
  return (
    <Suspense>
      <Farms />
    </Suspense>
  );
}
