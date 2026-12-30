"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANG_COOKIE, LANGS, localHref, stripLang, type Lang } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { Icon } from "@/components/public/Icon";
import { LAUNCH_PATH } from "@/lib/site-status";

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
 * "button" (workspace top bar): one button, written in the other language, that switches like "toggle".
 */
export default function LangSwitch({ mode = "link", className = "", dark = false }: { mode?: "link" | "toggle" | "button"; className?: string; dark?: boolean }) {
  const lang = useLang();
  const t = useT();
  // const path = usePathname() || "/";
  const shown = usePathname() || "/";
  // The launching page is shown at "/" through a rewrite: the server may see /launching where the browser sees "/".
  const path = stripLang(shown) === LAUNCH_PATH ? "/" : shown;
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

  const choose = (l: Lang) => {
    if (l === lang) return;
    saveLang(l);
    start(() => router.refresh());
  };

  if (mode === "button") {
    const other: Lang = lang === "ur" ? "en" : "ur";
    return (
      <button type="button" className={`${cls} langsw-btn`} lang={other} aria-label={`${t("Language")}: ${NAME[other]}`} aria-busy={busy || undefined} disabled={busy} onClick={() => choose(other)}>
        <Icon name="globe" size={16} />
        <span>{NAME[other]}</span>
      </button>
    );
  }

  return (
    <div
      className={cls}
      role="radiogroup"
      aria-label={t("Language")}
      aria-busy={busy || undefined}
      onKeyDown={(e) => {
        // Two choices: any arrow key moves to the other one, as native radios do.
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
        e.preventDefault();
        choose(lang === "ur" ? "en" : "ur");
      }}
    >
      {LANGS.map((l) => (
        <button key={l} type="button" role="radio" lang={l} aria-checked={l === lang} tabIndex={l === lang ? 0 : -1} disabled={busy} onClick={() => choose(l)}>
          {NAME[l]}
        </button>
      ))}
    </div>
  );
}
