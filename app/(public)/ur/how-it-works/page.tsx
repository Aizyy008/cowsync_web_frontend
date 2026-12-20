import Page, { metadata as en } from "../../how-it-works/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/how-it-works", en);

/** Urdu twin of /how-it-works: the English page, rendered in Urdu. */
export default function UrduPage() {
  setLang("ur");
  return <Page />;
}
