import type { Metadata } from "next";
import { i18nMeta } from "@/lib/i18n/meta";

// export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };
// Canonical and hreflang like every other public page, so the Urdu twin's links are answered.
export const metadata: Metadata = i18nMeta("en", "/forgot-password", { title: "Reset your password", robots: { index: false } });

/** The form itself is rendered by the shared (auth) layout, so sign in -> reset slides instead of reloading. */
export default function ForgotPasswordPage() {
  return null;
}
