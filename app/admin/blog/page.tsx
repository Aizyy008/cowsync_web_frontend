// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import { BlogList } from "@/components/admin/pages/Blog";

// export const metadata: Metadata = { title: "Blog" };
export const generateMetadata = () => titled(tk("Blog"));

export default function Page() {
  return (
    <Suspense>
      <BlogList />
    </Suspense>
  );
}
