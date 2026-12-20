// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { notFound } from "next/navigation";
import { BlogEditor } from "@/components/admin/pages/Blog";

// export const metadata: Metadata = { title: "Edit post" };
export const generateMetadata = () => titled(tk("Edit post"));

// Next 14 form: export default function Page({ params }: { params: { id: string } }) {
export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params; // Next 15: params are a Promise
  const id = /^\d{1,9}$/.test(params.id) ? Number(params.id) : null;
  if (!id) notFound();
  return <BlogEditor id={id} />;
}
