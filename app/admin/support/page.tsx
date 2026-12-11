import type { Metadata } from "next";
import { Suspense } from "react";
import Support from "@/components/admin/pages/Support";

export const metadata: Metadata = { title: "Support queries" };

export default function Page() {
  return (
    <Suspense>
      <Support />
    </Suspense>
  );
}
