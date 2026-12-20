/**
 * Language for server components. A page (or workspace layout) calls setLang() once at the top; the server
 * components it renders read it with getT(), so the language does not have to be passed down as a prop.
 * React's cache() scopes the value to one render, so two requests never share it.
 * Server only: it imports the full Urdu catalogue, which must never reach a client bundle.
 */
import { cache } from "react";
import { localHref, makeT, type Lang, type T } from "./index";
import { UR_ALL } from "./ur";

const store = cache(() => ({ lang: "en" as Lang }));

export function setLang(lang: Lang) {
  store().lang = lang;
}

export const getLang = (): Lang => store().lang;

export function getT(lang: Lang = getLang()): T {
  return makeT(lang, UR_ALL);
}

/** Links for this page's language: "/about" becomes "/ur/about" on an Urdu page. */
export function getHref(lang: Lang = getLang()) {
  return (href: string) => localHref(lang, href);
}
