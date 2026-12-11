import type { Metadata } from "next";
import { Suspense } from "react";
import { DiseasePage } from "@/components/farm/DiseasePage";

export const metadata: Metadata = { title: "Disease records" };

export default function Page() {
  return (
    <Suspense>
      <DiseasePage />
    </Suspense>
  );
}
