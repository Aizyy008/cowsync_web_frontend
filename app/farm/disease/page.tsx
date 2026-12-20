// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { DiseasePage } from "@/components/farm/DiseasePage";

// export const metadata: Metadata = { title: "Disease records" };
export const generateMetadata = () => titled(tk("Disease records"));

export default function Page() {
  return (
    <Suspense>
      <DiseasePage />
    </Suspense>
  );
}
