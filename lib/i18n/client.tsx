"use client";
/**
 * Language for client components. The nearest server layout passes the language and, for Urdu only, the part of
 * the catalogue that area needs; English pages ship no catalogue at all.
 */
import { createContext, useContext, useMemo } from "react";
import { dirOf, fmtDate, fmtDateTime, fmtNumber, fmtTime, localHref, makeT, type Dict, type Lang, type T } from "./index";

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

/**
 * Numbers, dates and counts in the page's language, for the workspaces. English output is exactly what the
 * console printed before (en-US numbers, en-GB dates), so English pages do not change.
 */
export function useFmt() {
  const { lang, t } = useContext(I18n);
  return useMemo(() => {
    const num = (n: number | null | undefined, digits = 0) =>
      n == null || Number.isNaN(n) ? "–" : fmtNumber(lang, digits ? n : Math.round(n), digits ? { maximumFractionDigits: digits } : undefined);
    const date = (iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) =>
      (iso && fmtDate(lang, iso, opts)) || "–";
    const time = (iso: string | null | undefined, opts?: Intl.DateTimeFormatOptions) => (iso && fmtTime(lang, iso, opts)) || "";
    const dateTime = (iso: string | null | undefined, opts?: Intl.DateTimeFormatOptions) => (iso && fmtDateTime(lang, iso, opts)) || "";
    /** "3 cows" / "3 گائیں": the noun goes through the catalogue in its English singular or plural. */
    const plural = (n: number, one: string, many = one + "s") => `${fmtNumber(lang, n)} ${t(n === 1 ? one : many)}`;
    /** "Just now", "5 min ago", "Yesterday", then the date. */
    const when = (iso: string | null | undefined) => {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      const s = (Date.now() - d.getTime()) / 1000;
      if (s < 60) return t("Just now");
      if (s < 3600) return t("{n} min ago", { n: Math.floor(s / 60) });
      if (s < 86400) return t("{n} h ago", { n: Math.floor(s / 3600) });
      if (s < 172800) return t("Yesterday");
      return date(iso);
    };
    /** A calendar day: "Today", "Yesterday", else "4 Mar" (with the year when asked). */
    const day = (iso: string | null | undefined, withYear = false) => {
      if (!iso) return "–";
      const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
      if (Number.isNaN(d.getTime())) return "–";
      const key = (x: Date) => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
      if (key(d) === key(new Date())) return t("Today");
      if (key(d) === key(new Date(Date.now() - 864e5))) return t("Yesterday");
      return fmtDate(lang, d, { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
    };
    /** "06:30" from the server as "6:30 AM" (English) or "6:30 صبح" (Urdu). */
    const clock = (hhmm: string | null | undefined) => {
      if (!hhmm) return "";
      const [h, m] = hhmm.split(":").map(Number);
      if (!Number.isFinite(h) || !Number.isFinite(m)) return "";
      return fmtTime(lang, new Date(2000, 0, 1, h, m), { hour: "numeric", minute: "2-digit" });
    };
    /** Milk in litres, one decimal: "12.5 L". */
    const litres = (n: number | null | undefined) => (n == null || Number.isNaN(n) ? "–" : `${fmtNumber(lang, Math.round(n * 10) / 10)} ${t("L")}`);
    // const rs = (n: number | null | undefined) => (n == null || Number.isNaN(n) ? "–" : `${t("Rs")} ${fmtNumber(lang, Math.round(n))}`);
    /** Rupees: "Rs 1,500" (English) or "1,500 روپے" (Urdu), so each language keeps its own word order. */
    const rs = (n: number | null | undefined) => (n == null || Number.isNaN(n) ? "–" : t("Rs {n}", { n: fmtNumber(lang, Math.round(n)) }));
    /** A length of time in minutes: "45 min", "2 h 5 min", "3 days". */
    const mins = (m: number | null | undefined) =>
      m == null || !Number.isFinite(m)
        ? t("a while")
        : m < 60
          ? t("{m} min", { m: fmtNumber(lang, m) })
          : m < 48 * 60
            ? m % 60
              ? t("{h} h {m} min", { h: Math.floor(m / 60), m: m % 60 })
              : t("{h} h", { h: Math.floor(m / 60) })
            : t("{d} days", { d: fmtNumber(lang, Math.floor(m / 1440)) });
    return { lang, num, date, time, dateTime, plural, when, day, clock, litres, rs, mins };
  }, [lang, t]);
}
