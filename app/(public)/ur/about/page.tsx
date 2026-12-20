import Page, { metadata as en } from "../../about/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/about", en);

/** Urdu twin of /about: the English page, rendered in Urdu. */
export default function UrduPage() {
  setLang("ur");
  return <Page />;
}
