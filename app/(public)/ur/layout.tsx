import { I18nProvider } from "@/lib/i18n/client";
import { setLang } from "@/lib/i18n/server";
import { UR_PUBLIC } from "@/lib/i18n/ur";

/** Sets <html lang dir> before paint, so the scrollbar side and the page language are right from the start. */
const htmlGate = `document.documentElement.lang='ur';document.documentElement.dir='rtl'`;

/**
 * The Urdu website: the same pages as English, under /ur. Each page file here renders the English page with the
 * language set to Urdu, so the two can never drift apart. Client components get the Urdu catalogue from here.
 */
export default function UrduLayout({ children }: { children: React.ReactNode }) {
  setLang("ur");
  return (
    <I18nProvider lang="ur" dict={UR_PUBLIC}>
      <script dangerouslySetInnerHTML={{ __html: htmlGate }} />
      {children}
    </I18nProvider>
  );
}
