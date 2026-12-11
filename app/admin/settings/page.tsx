import type { Metadata } from "next";
import { Suspense } from "react";
import Settings from "@/components/admin/pages/Settings";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <Suspense>
      <Settings />
    </Suspense>
  );
}
