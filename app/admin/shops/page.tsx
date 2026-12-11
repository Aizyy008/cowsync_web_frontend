import type { Metadata } from "next";
import { Suspense } from "react";
import { Shops } from "@/components/admin/pages/Records";

export const metadata: Metadata = { title: "Shops" };

export default function Page() {
  return (
    <Suspense>
      <Shops />
    </Suspense>
  );
}
