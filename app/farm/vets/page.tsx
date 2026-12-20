// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { VetsPage } from "@/components/farm/VetsPage";

// export const metadata: Metadata = { title: "Veterinarians" };
export const generateMetadata = () => titled(tk("Veterinarians"));

export default function Page() {
  return (
    <Suspense>
      <VetsPage />
    </Suspense>
  );
}
