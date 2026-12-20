// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { GeofencePage } from "@/components/farm/GeofencePage";

// export const metadata: Metadata = { title: "Geofencing" };
export const generateMetadata = () => titled(tk("Geofencing"));

export default function Page() {
  return (
    <Suspense>
      <GeofencePage />
    </Suspense>
  );
}
