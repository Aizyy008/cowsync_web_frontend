import type { Metadata } from "next";
import { Suspense } from "react";
import { GeofencePage } from "@/components/farm/GeofencePage";

export const metadata: Metadata = { title: "Geofencing" };

export default function Page() {
  return (
    <Suspense>
      <GeofencePage />
    </Suspense>
  );
}
