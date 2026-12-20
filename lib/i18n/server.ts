/**
 * Language for server components. A page (or workspace layout) calls setLang() once at the top; the server
 * components it renders read it with getT(), so the language does not have to be passed down as a prop.
 * React's cache() scopes the value to one render, so two requests never share it.
 * Server only: it imports the full Urdu catalogue, which must never reach a client bundle.
 */
import { cache } from "react";
import { LANG_COOKIE, localHref, makeT, parseLang, type Lang, type T } from "./index";
import { UR_ALL } from "./ur";

const store = cache(() => ({ lang: "en" as Lang }));

export function setLang(lang: Lang) {
  store().lang = lang;
}

export const getLang = (): Lang => store().lang;

export function getT(lang: Lang = getLang()): T {
  return makeT(lang, UR_ALL);
}

/** The workspaces (/farm, /admin) keep one URL for both languages: the cs_lang cookie picks it. */
export async function cookieLang(): Promise<Lang> {
  const { cookies } = await import("next/headers");
  return parseLang((await cookies()).get(LANG_COOKIE)?.value);
}

/** A workspace page title in the chosen language: export const generateMetadata = () => titled(tk("Cows")). */
export async function titled(en: string): Promise<{ title: string }> {
  return { title: getT(await cookieLang())(en) };
}

/** Links for this page's language: "/about" becomes "/ur/about" on an Urdu page. */
export function getHref(lang: Lang = getLang()) {
  return (href: string) => localHref(lang, href);
}
