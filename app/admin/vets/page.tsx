// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { Vets } from "@/components/admin/pages/Records";

// export const metadata: Metadata = { title: "Veterinarians" };
export const generateMetadata = () => titled(tk("Veterinarians"));

export default function Page() {
  return (
    <Suspense>
      <Vets />
    </Suspense>
  );
}
