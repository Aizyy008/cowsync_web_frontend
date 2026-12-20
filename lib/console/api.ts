"use client";
/**
 * Browser client shared by the admin console and the farmer workspace. Every call goes through our own proxy (/api/v1/...), which adds the
 * token from the httpOnly cookie. Errors come back as AdminError with a short message that is safe to show.
 */

import { tk } from "@/lib/i18n";

/* Messages here are English keys: screens show them through tr(e.message), and the server already sends Urdu when asked. */
export class AdminError extends Error {
  constructor(public status: number, message: string, public code = "error", public fields: Record<string, string> = {}) {
    super(message);
  }
}

const OFFLINE = tk("You're offline or the CowSync server can't be reached. Check your connection and try again.");
const FALLBACK: Record<number, string> = {
  403: tk("You don't have access to that."),
  404: tk("We couldn't find that. It may have been removed."),
  409: tk("That can't be done right now."),
  413: tk("That file is too large. Use an image under 5 MB."),
  429: tk("Too many requests. Wait a moment and try again."),
};

// let refreshing: Promise<boolean> | null = null;
// function refreshOnce(): Promise<boolean> { … .then((r) => r.ok).catch(() => false) … }
// (any failure, even no network, counted as "session over" and signed the person out)
type Renewal = "ok" | "ended" | "unavailable";
let refreshing: Promise<Renewal> | null = null;

/** One refresh at a time for the whole tab, so parallel calls never race to rotate the token. */
function refreshOnce(): Promise<Renewal> {
  if (!refreshing) {
    refreshing = fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" })
      .then((r): Renewal => (r.ok ? "ok" : r.status === 401 ? "ended" : "unavailable"))
      .catch((): Renewal => "unavailable")
      .finally(() => setTimeout(() => (refreshing = null), 0));
  }
  return refreshing;
}

let leaving = false;
/** Clears the dead session's cookies on the server, then shows sign-in with the reason and a way back. */
export function sessionExpired(why: "expired" | "blocked" = "expired") {
  if (leaving || typeof window === "undefined") return;
  leaving = true;
  const next = window.location.pathname + window.location.search;
  window.location.assign(`/api/auth/end?why=${why}&next=${encodeURIComponent(next)}`);
}

type Opts = { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal; raw?: boolean };

export const synced = { at: 0, listeners: new Set<(t: number) => void>() };
const markSynced = () => {
  synced.at = Date.now();
  synced.listeners.forEach((l) => l(synced.at));
};

/** path is relative to /api/v1/, e.g. "admin/users/?tab=farmer". */
export async function api<T>(path: string, opts: Opts = {}): Promise<T> {
  const { method = "GET", body, form, signal, raw } = opts;
  // No trailing slash: Next would 308 it (and an https upgrade can break the redirect). The proxy adds Django's slash.
  const url = `/api/v1/${path.replace(/^\/+/, "").replace(/\/+(?=\?|$)/, "")}`;
  const init: RequestInit = {
    method,
    signal,
    credentials: "same-origin",
    headers: form ? { Accept: "application/json" } : body === undefined ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
    body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
  };
  let res: Response;
  try {
    res = await fetch(url, init);
    if (res.status === 401) {
      // if (await refreshOnce()) res = await fetch(url, init);
      const renewal = await refreshOnce();
      // The session may be fine and only the server unreachable: say so, never sign the person out for it.
      if (renewal === "unavailable") throw new AdminError(0, OFFLINE, "offline");
      if (renewal === "ok") res = await fetch(url, init);
      if (res.status === 401) {
        const code = await res.clone().json().then((j) => j?.error?.code).catch(() => "");
        sessionExpired(code === "account_blocked" ? "blocked" : "expired");
        throw new AdminError(401, tk("Your session has ended. Taking you to sign in…"), "session_expired");
      }
    }
  } catch (e) {
    if (e instanceof AdminError) throw e;
    if ((e as Error)?.name === "AbortError") throw e;
    throw new AdminError(0, OFFLINE, "offline");
  }
  if (res.ok) {
    markSynced();
    if (raw) return res as unknown as T;
    if (res.status === 204) return undefined as T;
    return (await res.json().catch(() => undefined)) as T;
  }
  const data = await res.json().catch(() => null);
  const e = data?.error;
  throw new AdminError(
    res.status,
    (typeof e?.message === "string" && e.message) || FALLBACK[res.status] || tk("Something went wrong on our side. Please try again."),
    e?.code || "error",
    e?.fields || {},
  );
}

/** Downloads a CSV through the proxy and saves it with the server's file name. */
export async function download(path: string, fallbackName: string) {
  const res = await api<Response>(path, { raw: true });
  const blob = await res.blob();
  const cd = res.headers.get("content-disposition") || "";
  const name = /filename="?([^"]+)"?/.exec(cd)?.[1] || fallbackName;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export async function signOut() {
  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  } finally {
    try {
      // Also end any farmer workspace session kept by the old pages on this browser.
      ["jwt", "user_role", "isAuthenticated", "login_user_id", "admin_id", "farmer_id"].forEach((k) => localStorage.removeItem(k));
    } catch {}
    window.location.assign("/login");
  }
}

// ---------- types shared by both consoles ----------

export type Page<T> = { results: T[]; count: number; page: number; pages: number };
export type MonthValue = { month: string; value: number };

/** Clearer name for new code; the same class. */
export { AdminError as ConsoleError };
