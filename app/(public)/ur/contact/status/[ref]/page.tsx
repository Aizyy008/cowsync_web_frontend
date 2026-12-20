import Page, { metadata as en } from "../../../../contact/status/[ref]/page";
import { getT, setLang } from "@/lib/i18n/server";

// Private to the sender, like the English page: never indexed, no hreflang, no referrer.
export const metadata = { ...en, title: typeof en.title === "string" ? getT("ur")(en.title) : en.title };

type Props = { params: Promise<{ ref: string }> };

/** Urdu twin of the message status page. */
export default function UrduContactStatus(props: Props) {
  setLang("ur");
  return <Page {...props} />;
}
