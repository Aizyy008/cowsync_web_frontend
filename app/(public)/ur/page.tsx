import Page, { metadata as en } from "../page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/", en);
export const revalidate = 300;

/** Urdu twin of /: the English page, rendered in Urdu. */
export default function UrduPage() {
  setLang("ur");
  return <Page />;
}
