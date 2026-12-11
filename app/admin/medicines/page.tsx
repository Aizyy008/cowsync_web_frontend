import type { Metadata } from "next";
import { Suspense } from "react";
import { Medicines } from "@/components/admin/pages/Records";

export const metadata: Metadata = { title: "Medicines" };

export default function Page() {
  return (
    <Suspense>
      <Medicines />
    </Suspense>
  );
}
