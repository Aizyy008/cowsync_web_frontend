import type { Metadata } from "next";
import { Suspense } from "react";
import Activity from "@/components/admin/pages/Activity";

export const metadata: Metadata = { title: "Activity log" };

export default function Page() {
  return (
    <Suspense>
      <Activity />
    </Suspense>
  );
}
