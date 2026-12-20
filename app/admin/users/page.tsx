// import type { Metadata } from "next";
import { tk } from "@/lib/i18n";
import { titled } from "@/lib/i18n/server";
import { Suspense } from "react";
import Users from "@/components/admin/pages/Users";

// export const metadata: Metadata = { title: "Users" };
export const generateMetadata = () => titled(tk("Users"));

export default function Page() {
  return (
    <Suspense>
      <Users />
    </Suspense>
  );
}
