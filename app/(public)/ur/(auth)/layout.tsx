import AuthLayout from "../../(auth)/layout";
import { setLang } from "@/lib/i18n/server";

/**
 * Same shared sign-in layout as English (/login, /signup, /forgot-password), under /ur.
 * Sets the language itself: moving between pages renders only the segments that change, not the /ur layout.
 */
export default function UrduAuthLayout({ children }: { children: React.ReactNode }) {
  setLang("ur");
  return <AuthLayout>{children}</AuthLayout>;
}
