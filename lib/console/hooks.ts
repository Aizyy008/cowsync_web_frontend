"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AdminError, api } from "./api";
import { tk } from "@/lib/i18n";

/**
 * Loads one API path. Keeps the previous data while a new path loads, so tables never flash empty.
 * A null path means "don't load yet".
 */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<AdminError | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!path) return;
    const ctrl = new AbortController();
    setLoading(true);
    api<T>(path, { signal: ctrl.signal })
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e) => {
        if ((e as Error)?.name === "AbortError") return;
        setError(e instanceof AdminError ? e : new AdminError(0, tk("Something went wrong. Please try again.")));
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [path, tick]);

  return { data, setData, error, loading, reload };
}

/** Search, filters, tab and page live in the URL, so back, refresh and shared links keep them. */
export function useUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const get = useCallback((k: string, d = "") => params.get(k) ?? d, [params]);
  const set = useCallback(
    (patch: Record<string, string | number | null | undefined>, opts: { resetPage?: boolean } = { resetPage: true }) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([k, v]) => (v === null || v === undefined || v === "" ? next.delete(k) : next.set(k, String(v))));
      if (opts.resetPage && !("page" in patch)) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );
  return { get, set, params };
}

/** Text input that updates the URL after the user pauses typing. */
export function useDebounced(value: string, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Builds "admin/x/?a=1&b=2" from a base and a params object, dropping empty values. */
export function qs(base: string, p: Record<string, string | number | undefined | null>) {
  const u = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") u.set(k, String(v));
  });
  const s = u.toString();
  return s ? `${base}?${s}` : base;
}

/** Runs an async action once at a time and exposes a busy flag for the button. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const live = useRef(true);
  useEffect(() => () => void (live.current = false), []);
  const run = useCallback(async <R,>(fn: () => Promise<R>): Promise<R | undefined> => {
    setBusy(true);
    try {
      return await fn();
    } finally {
      if (live.current) setBusy(false);
    }
  }, []);
  return { busy, run };
}

export const fmtNum = (n: number | null | undefined) => (n == null ? "–" : Math.round(n).toLocaleString("en-US"));
export const fmtRs = (n: number | null | undefined) => (n == null ? "–" : `Rs ${Math.round(n).toLocaleString("en-US")}`);
export const fmtDate = (iso: string | null | undefined) => {
  if (!iso) return "–";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "–" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};
export const fmtWhen = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 172800) return "Yesterday";
  return fmtDate(iso);
};
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

const still = () => () => {};
/**
 * False on the server and while the page hydrates, true afterwards. The website server runs on UTC and visitors are
 * on Pakistan time, so anything drawn from the clock (today's date, morning or evening) waits for this, otherwise
 * the server and browser disagree (React error 418) and the server's wrong day can stick.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(still, () => true, () => false);
}

/** Today as YYYY-MM-DD in the visitor's own calendar; "" on the server and while hydrating. */
export function useToday(): string {
  return useSyncExternalStore(still, localToday, () => "");
}

/** YYYY-MM-DD for a date in the browser's calendar (not UTC). */
export function localToday(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
