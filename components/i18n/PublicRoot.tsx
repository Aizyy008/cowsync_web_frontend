"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { dirOf, langFromPath } from "@/lib/i18n";
import { I18nProvider } from "@/lib/i18n/client";
import { UR_COMMON } from "@/lib/i18n/ur/common";

/**
 * Root of the public website. The language comes from the URL (/ur/... is Urdu), so static pages are rendered
 * in the right language and direction with no flash; the <html> element follows on every navigation.
 * Only the small shared catalogue is here (for the parts above the page: intro, loader, paused bar); the Urdu
 * pages' own text comes from app/(public)/ur/layout.tsx, so English visitors never download it.
 */
export default function PublicRoot({ className, children }: { className: string; children: React.ReactNode }) {
  const lang = langFromPath(usePathname());
  const dir = dirOf(lang);
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dir;
  }, [lang, dir]);
  // Leaving the public site (for a workspace): hand <html> back in English until that area sets its own.
  useEffect(
    () => () => {
      document.documentElement.lang = "en";
      document.documentElement.removeAttribute("dir");
    },
    [],
  );
  return (
    <I18nProvider lang={lang} dict={lang === "ur" ? UR_COMMON : undefined}>
      <div className={className} lang={lang} dir={dir}>
        <a href="#main" className="skip">
          {lang === "ur" ? "مواد پر جائیں" : "Skip to content" /* i18n-ignore: written in both languages here */}
        </a>
        {children}
        <Toaster position="top-center" richColors closeButton dir={dir} />
      </div>
    </I18nProvider>
  );
}
