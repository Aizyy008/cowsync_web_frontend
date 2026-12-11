import type { Metadata } from "next";
import { BlogEditor } from "@/components/admin/pages/Blog";

export const metadata: Metadata = { title: "New post" };

export default function Page() {
  return <BlogEditor id={null} />;
}
