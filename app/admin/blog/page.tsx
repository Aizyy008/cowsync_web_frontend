import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogList } from "@/components/admin/pages/Blog";

export const metadata: Metadata = { title: "Blog" };

export default function Page() {
  return (
    <Suspense>
      <BlogList />
    </Suspense>
  );
}
