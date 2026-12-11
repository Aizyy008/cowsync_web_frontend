import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogEditor } from "@/components/admin/pages/Blog";

export const metadata: Metadata = { title: "Edit post" };

export default function Page({ params }: { params: { id: string } }) {
  const id = /^\d{1,9}$/.test(params.id) ? Number(params.id) : null;
  if (!id) notFound();
  return <BlogEditor id={id} />;
}
