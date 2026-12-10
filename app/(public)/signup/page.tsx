import type { Metadata } from "next";
import AuthShell from "@/components/public/auth/AuthShell";
import SignupForm from "@/components/public/auth/SignupForm";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage({ searchParams }: { searchParams: { checkout?: string } }) {
  return (
    <AuthShell>
      <SignupForm paid={searchParams.checkout === "success"} />
    </AuthShell>
  );
}
