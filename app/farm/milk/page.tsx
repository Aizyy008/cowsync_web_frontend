// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import MilkPage from "@/components/farm/MilkPage";

// export const metadata: Metadata = { title: "Milk records" };
export const generateMetadata = () => titled(tk("Milk records"));

export default function Page() {
  return (
    <Suspense>
      <MilkPage />
    </Suspense>
  );
}
