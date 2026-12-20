import Page, { metadata as en } from "../../privacy/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/privacy", en);

/** Urdu twin of /privacy: the English page, rendered in Urdu. */
export default function UrduPage() {
  setLang("ur");
  return <Page />;
}
