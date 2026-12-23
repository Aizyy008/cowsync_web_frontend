import Page, { metadata as en } from "../../delete-account/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/delete-account", en);

/** Urdu twin of /delete-account. */
export default function UrduDeleteAccount() {
  setLang("ur");
  return <Page />;
}
