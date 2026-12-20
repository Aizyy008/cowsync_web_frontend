import type { Metadata } from "next";
import { i18nMeta } from "@/lib/i18n/meta";

// export const metadata: Metadata = { title: "Create an account" };
// Canonical and hreflang like every other public page, so the Urdu twin's links are answered.
export const metadata: Metadata = i18nMeta("en", "/signup", { title: "Create an account" });

/** The form itself is rendered by the shared (auth) layout. */
export default function SignupPage() {
  return null;
}
