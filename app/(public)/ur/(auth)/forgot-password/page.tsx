import Page, { metadata as en } from "../../../(auth)/forgot-password/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/forgot-password", en);

/** Urdu twin of /forgot-password: the English page, rendered in Urdu. */
export default function UrduPage() {
  setLang("ur");
  return <Page />;
}
