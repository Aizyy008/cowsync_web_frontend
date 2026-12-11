import type { Metadata } from "next";
import { Suspense } from "react";
import CowsPage from "@/components/farm/CowsPage";

export const metadata: Metadata = { title: "Cows" };

export default function Page() {
  return (
    <Suspense>
      <CowsPage />
    </Suspense>
  );
}
