// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { BlogEditor } from "@/components/admin/pages/Blog";

// export const metadata: Metadata = { title: "New post" };
export const generateMetadata = () => titled(tk("New post"));

export default function Page() {
  return <BlogEditor id={null} />;
}
