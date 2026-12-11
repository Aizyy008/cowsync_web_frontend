"use client";
/**
 * Browser client for the admin console. Every call goes through our own proxy (/api/v1/...), which adds the
 * token from the httpOnly cookie. Errors come back as AdminError with a short message that is safe to show.
 */

export class AdminError extends Error {
  constructor(public status: number, message: string, public code = "error", public fields: Record<string, string> = {}) {
    super(message);
  }
}

const OFFLINE = "You're offline or the CowSync server can't be reached. Check your connection and try again.";
const FALLBACK: Record<number, string> = {
  403: "You don't have access to that.",
  404: "We couldn't find that. It may have been removed.",
  409: "That can't be done right now.",
  413: "That file is too large. Use an image under 5 MB.",
  429: "Too many requests. Wait a moment and try again.",
};

let refreshing: Promise<boolean> | null = null;

/** One refresh at a time for the whole tab, so parallel calls never race to rotate the token. */
function refreshOnce(): Promise<boolean> {
  if (!refreshing) {
    refreshing = fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" })
      .then((r) => r.ok)
      .catch(() => false)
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
      if (await refreshOnce()) res = await fetch(url, init);
      if (res.status === 401) {
        const code = await res.clone().json().then((j) => j?.error?.code).catch(() => "");
        sessionExpired(code === "account_blocked" ? "blocked" : "expired");
        throw new AdminError(401, "Your session has ended. Taking you to sign in…", "session_expired");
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
    (typeof e?.message === "string" && e.message) || FALLBACK[res.status] || "Something went wrong on our side. Please try again.",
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

// ---------- shared types ----------
export type Page<T> = { results: T[]; count: number; page: number; pages: number };

export type Me = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  email_masked: string;
  contact_no: string;
  role: string;
  image_url: string | null;
  date_joined: string | null;
};

export type Owner = { id: number; name: string; username: string };

export type UserRow = {
  id: number;
  username: string;
  full_name: string;
  first_name: string;
  last_name: string;
  role: "Farmer" | "Shop Owner" | "Customer" | "Admin";
  email_masked: string;
  phone_masked: string;
  place_name: string;
  image_url: string | null;
  date_joined: string | null;
  last_login: string | null;
  is_blocked: boolean;
  block_reason: string;
  is_self: boolean;
};

export type UserDetail = UserRow & {
  place_location: string;
  farms: { id: number; name: string; location: string; cows: number }[];
  shops: { id: number; name: string; status: string; products: number }[];
  subscriptions: { plan: string; duration: string; devices: number; status: string }[];
  orders: number | null;
  blocked_by: string;
  blocked_at: string | null;
};

export type Farm = { id: number; name: string; location: string; image_url: string | null; created_at: string | null; cows: number | null; owner: Owner; impact?: { cows: number } };
export type Shop = { id: number; name: string; location: string; status: "Open" | "Closed"; image_url: string | null; created_at: string | null; products: number; owner: Owner; impact?: { products: number; orders: number } };
export type Disease = { id: number; code: string; name: string };
export type Medicine = { id: number; name: string; composition: string; instructions: string; benefits: string; description: string; image_url: string | null; disease: Disease | null };
export type Vet = { id: number; first_name: string; last_name: string; name: string; email: string; phone: string; clinic: string; speciality: string; address: string; fee: number; hours: string; image_url: string | null };
export type Device = { id: number; name: string; measures: string; price: number; plans: number };
export type Plan = {
  id: number;
  plan: "BP" | "SP" | "GP" | "PP";
  plan_name: string;
  price: number;
  duration: "M" | "Y";
  duration_name: string;
  status: "A" | "I" | "R";
  status_name: string;
  device: { id: number; name: string; price: number };
  subscribers: number;
  devices_sold: number;
};
export type Blog = { id: number; title: string; description: string; date: string | null; is_active: boolean; cover_url: string | null; sections_count: number; sections?: { heading: string; content: string }[] };
export type Query = {
  id: number;
  name: string;
  email_masked: string;
  message: string;
  status: "US" | "S";
  status_name: string;
  /** Timeline (null on messages from before it was recorded). */
  created_at?: string | null;
  read_at?: string | null;
  answered_at?: string | null;
  solved_at?: string | null;
};
export type QueryDetail = Query & { replies: { by: string; at: string | null; text: string }[] };
export type MonthValue = { month: string; value: number };
export type Dashboard = {
  generated_at: string;
  users: { total: number; today: number; this_month: number; last_month: number; blocked: number; by_role: Record<string, number> };
  farms: number;
  cows: number;
  shops: number;
  shops_open: number;
  subscriptions: { active: number; total: number };
  devices_sold: number;
  revenue: number;
  signups: MonthValue[];
  queries: { open: number; latest: Query[] };
  system: { cpu: number; memory: number; disk: number } | null;
};
export type Notice = { kind: "query" | "user"; id: number; title: string; text: string; at: string | null; href: string };
export type AuditRow = { id: number; actor: string; action: string; target_type: string; target_id: string; target: string; reason: string; at: string | null };
