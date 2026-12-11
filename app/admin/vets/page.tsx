import type { Metadata } from "next";
import { Suspense } from "react";
import { Vets } from "@/components/admin/pages/Records";

export const metadata: Metadata = { title: "Veterinarians" };

export default function Page() {
  return (
    <Suspense>
      <Vets />
    </Suspense>
  );
}
