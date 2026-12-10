import type { Metadata } from "next";
import AuthShell from "@/components/public/auth/AuthShell";
import ForgotForm from "@/components/public/auth/ForgotForm";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotForm />
    </AuthShell>
  );
}
