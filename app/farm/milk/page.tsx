import type { Metadata } from "next";
import { Suspense } from "react";
import MilkPage from "@/components/farm/MilkPage";

export const metadata: Metadata = { title: "Milk records" };

export default function Page() {
  return (
    <Suspense>
      <MilkPage />
    </Suspense>
  );
}
