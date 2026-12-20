"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANG_COOKIE, LANGS, localHref, type Lang } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { Icon } from "@/components/public/Icon";

/** Each language is written in itself, so anyone can find theirs. */
const NAME: Record<Lang, string> = { en: "English", ur: "اردو" };

export function saveLang(lang: Lang) {
  const secure = location.protocol === "https:" ? ";Secure" : "";
  document.cookie = `${LANG_COOKIE}=${lang};Path=/;Max-Age=31536000;SameSite=Lax${secure}`;
}

/**
 * Language switch.
 * "link" (public website): each language has its own URL, so the switch is one link, written in the other
 * language, to the same page in that language; the cookie remembers the choice for the next visit.
 * "toggle" (signed-in workspaces): one URL, so both languages are shown, the choice is saved and the page is
 * rendered again on the server.
 */
export default function LangSwitch({ mode = "link", className = "", dark = false }: { mode?: "link" | "toggle"; className?: string; dark?: boolean }) {
  const lang = useLang();
  const t = useT();
  const path = usePathname() || "/";
  const router = useRouter();
  const [busy, start] = useTransition();
  const cls = `langsw${dark ? " dark" : ""}${className ? ` ${className}` : ""}`;

  if (mode === "link") {
    const other: Lang = lang === "ur" ? "en" : "ur";
    // The query (for example a pricing topic on /contact) and the section anchor go along.
    const href = () => localHref(other, path) + (typeof location === "undefined" ? "" : location.search + location.hash);
    return (
      <Link
        className={`${cls} langsw-link`}
        href={localHref(other, path)}
        lang={other}
        hrefLang={other}
        prefetch={false}
        onClick={(e) => {
          saveLang(other);
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab or window: let the browser open it
          e.preventDefault();
          router.push(href());
        }}
      >
        <Icon name="globe" size={16} />
        <span>{NAME[other]}</span>
      </Link>
    );
  }

  return (
    <div className={cls} role="radiogroup" aria-label={t("Language")} aria-busy={busy || undefined}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          lang={l}
          aria-checked={l === lang}
          disabled={busy}
          onClick={() => {
            if (l === lang) return;
            saveLang(l);
            start(() => router.refresh());
          }}
        >
          {NAME[l]}
        </button>
      ))}
    </div>
  );
}
