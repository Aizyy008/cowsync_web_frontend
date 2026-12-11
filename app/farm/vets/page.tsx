import type { Metadata } from "next";
import { Suspense } from "react";
import { VetsPage } from "@/components/farm/VetsPage";

export const metadata: Metadata = { title: "Veterinarians" };

export default function Page() {
  return (
    <Suspense>
      <VetsPage />
    </Suspense>
  );
}
