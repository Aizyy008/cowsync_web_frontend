import type { Metadata } from "next";
import Page, { generateMetadata as enMeta } from "../../../blog/[id]/page";
import { i18nMeta } from "@/lib/i18n/meta";
import { setLang } from "@/lib/i18n/server";

export const revalidate = 300;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  return i18nMeta("ur", `/blog/${encodeURIComponent(id)}`, await enMeta(props));
}

/** Urdu twin of an article: the page around it is Urdu; the article itself is written in English and stays so. */
export default function UrduArticle(props: Props) {
  setLang("ur");
  return <Page {...props} />;
}
