/**
 * Languages for the website: English (default) and Urdu.
 *
 * Text in code stays English and is passed through t(). The Urdu catalogue (lib/i18n/ur/*) is keyed by that
 * English text, so code reads naturally and anything not yet translated falls back to English, never to a blank.
 * This file holds no catalogue, so importing it never adds Urdu text to an English page's bundle.
 */
export type Lang = "en" | "ur";
export const LANGS: Lang[] = ["en", "ur"];

/** Readable cookie with the person's choice. Not sensitive: it only picks the language. */
export const LANG_COOKIE = "cs_lang";
export const parseLang = (v: string | null | undefined): Lang => (v === "ur" ? "ur" : "en");

export const dirOf = (lang: Lang): "ltr" | "rtl" => (lang === "ur" ? "rtl" : "ltr");

/** Western digits in both languages: that is how prices, readings and dates are printed in Pakistan. */
export const localeOf = (lang: Lang) => (lang === "ur" ? "ur-PK-u-nu-latn" : "en-GB");

export type Dict = Readonly<Record<string, string>>;
export type Vars = Record<string, string | number>;
export type T = (en: string, vars?: Vars) => string;

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

export function makeT(lang: Lang, dict: Dict): T {
  if (lang === "en") return (en, vars) => fill(en, vars);
  return (en, vars) => fill(dict[en] ?? en, vars);
}

/** Marks a string as text to translate where it is declared (for example in a constant list); t() translates it where shown. */
export const tk = <S extends string>(s: S) => s;

// ---------- formatting ----------

type DateIn = Date | string | number;
const toDate = (d: DateIn) => (d instanceof Date ? d : new Date(d));

export function fmtNumber(lang: Lang, n: number, opts?: Intl.NumberFormatOptions) {
  return n.toLocaleString(lang === "ur" ? localeOf("ur") : "en-US", opts);
}

export function fmtDate(lang: Lang, d: DateIn, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  const x = toDate(d);
  return Number.isNaN(x.getTime()) ? "" : x.toLocaleDateString(localeOf(lang), opts);
}

/** Urdu clocks are 24-hour: the browsers' Urdu data writes AM/PM in English letters inside Urdu text. */
const clockOpts = (lang: Lang, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormatOptions =>
  lang === "ur" && opts.hour ? { ...opts, hour12: undefined, hourCycle: "h23" } : opts;

export function fmtTime(lang: Lang, d: DateIn, opts: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" }) {
  const x = toDate(d);
  // return Number.isNaN(x.getTime()) ? "" : x.toLocaleTimeString(localeOf(lang), opts);
  return Number.isNaN(x.getTime()) ? "" : x.toLocaleTimeString(localeOf(lang), clockOpts(lang, opts));
}

export function fmtDateTime(lang: Lang, d: DateIn, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) {
  const x = toDate(d);
  // return Number.isNaN(x.getTime()) ? "" : x.toLocaleString(localeOf(lang), opts);
  return Number.isNaN(x.getTime()) ? "" : x.toLocaleString(localeOf(lang), clockOpts(lang, opts));
}

// ---------- public URLs ----------

/** Public pages that have an Urdu twin under /ur. Workspaces (/farm, /admin) keep one URL and read the cookie. */
const PUBLIC_PATH = /^\/(?:about|how-it-works|blog|contact|security|privacy|terms|delete-account|login|signup|forgot-password|launching)(?:[/?#]|$)|^\/(?:[?#]|$)/;

export const langFromPath = (path: string | null | undefined): Lang => (path === "/ur" || !!path?.startsWith("/ur/") || !!path?.startsWith("/ur?") || !!path?.startsWith("/ur#") ? "ur" : "en");

/** "/ur/about" -> "/about", "/ur" -> "/". */
export function stripLang(path: string): string {
  if (langFromPath(path) !== "ur") return path;
  const rest = path.slice(3);
  return rest === "" ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
}

export const isPublicPath = (path: string) => PUBLIC_PATH.test(stripLang(path));

/** The link for this language: "/about" -> "/ur/about" in Urdu. Other links (workspaces, outside sites) are unchanged. */
export function localHref(lang: Lang, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const base = stripLang(href);
  if (lang === "en" || !PUBLIC_PATH.test(base)) return base;
  return base === "/" ? "/ur" : base.startsWith("/#") || base.startsWith("/?") ? `/ur${base.slice(1)}` : `/ur${base}`;
}
