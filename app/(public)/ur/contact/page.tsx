import Page, { metadata as en } from "../../contact/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const metadata = i18nMeta("ur", "/contact", en);

type Props = { searchParams: Promise<{ topic?: string; plan?: string; period?: string }> };

/** Urdu twin of /contact. */
export default function UrduContact(props: Props) {
  setLang("ur");
  return <Page {...props} />;
}
