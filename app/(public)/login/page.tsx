import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/public/auth/AuthShell";
import LoginForm from "@/components/public/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
