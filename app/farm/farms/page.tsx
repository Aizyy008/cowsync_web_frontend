import type { Metadata } from "next";
import { Suspense } from "react";
import FarmsPage from "@/components/farm/FarmsPage";

export const metadata: Metadata = { title: "Farms" };

export default function Page() {
  return (
    <Suspense>
      <FarmsPage />
    </Suspense>
  );
}
