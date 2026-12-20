"use client";
/**
 * Language for client components. The nearest server layout passes the language and, for Urdu only, the part of
 * the catalogue that area needs; English pages ship no catalogue at all.
 */
import { createContext, useContext, useMemo } from "react";
import { dirOf, localHref, makeT, type Dict, type Lang, type T } from "./index";

type Ctx = { lang: Lang; t: T };
const EMPTY: Dict = {};
const I18n = createContext<Ctx>({ lang: "en", t: makeT("en", EMPTY) });

export function I18nProvider({ lang, dict, children }: { lang: Lang; dict?: Dict; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, t: makeT(lang, dict ?? EMPTY) }), [lang, dict]);
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useT = (): T => useContext(I18n).t;
export const useLang = (): Lang => useContext(I18n).lang;
export const useDir = () => dirOf(useContext(I18n).lang);

/** Links for this page's language: "/about" becomes "/ur/about" on an Urdu page. */
export function useHref() {
  const lang = useLang();
  return useMemo(() => (href: string) => localHref(lang, href), [lang]);
}
