import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

/** The form itself is rendered by the shared (auth) layout, so sign in -> reset slides instead of reloading. */
export default function ForgotPasswordPage() {
  return null;
}
