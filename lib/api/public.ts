/**
 * Typed client for the public CowSync API endpoints, used by the public site.
 * - one base URL (NEXT_PUBLIC_DJANGO_PUBLIC_URL), trailing slash removed;
 * - every request has a timeout;
 * - errors become short, human messages (UX-03); raw server text is never shown.
 */
import { fmtDate, tk, type Lang } from "@/lib/i18n";
import { API_BASE } from "@/lib/env";

export { API_BASE };

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const HUMAN: Record<number, string> = {
  0: tk("We can't reach CowSync right now. Check your connection and try again."),
  400: tk("Some details look wrong. Check the form and try again."),
  401: tk("Your username or password is not right."),
  403: tk("This account can't do that. Contact support if you think this is a mistake."),
  404: tk("We couldn't find that."),
  409: tk("That already exists."),
  429: tk("Too many attempts. Wait a minute and try again."),
  500: tk("Something went wrong on our side. Try again in a minute."),
};

export const humanError = (status: number) => HUMAN[status] || HUMAN[status >= 500 ? 500 : 400];

type Opts = { method?: string; body?: unknown; timeoutMs?: number; revalidate?: number | false };

export async function api<T>(path: string, { method = "GET", body, timeoutMs = 12000, revalidate }: Opts = {}): Promise<T> {
  if (!API_BASE) throw new ApiError(0, humanError(0));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
      ...(revalidate === undefined ? { cache: "no-store" as const } : { next: { revalidate } }),
    });
    if (!res.ok) throw new ApiError(res.status, humanError(res.status));
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, humanError(0));
  } finally {
    clearTimeout(timer);
  }
}

// ---------- public data (server side, cached) ----------
export type Stats = { farms: number | null; cows: number | null; farmers: number | null };

export async function getStats(): Promise<Stats> {
  const safe = async <T,>(p: Promise<T>) => p.catch(() => null);
  const [farms, cows, users] = await Promise.all([
    safe(api<{ total_farms: number }>("/get-total-farms/", { revalidate: 600, timeoutMs: 6000 })),
    safe(api<{ totalCows: number }>("/get-total-cows/", { revalidate: 600, timeoutMs: 6000 })),
    safe(api<{ Farmers: number }>("/get_total_users_by_role/", { revalidate: 600, timeoutMs: 6000 })),
  ]);
  return { farms: farms?.total_farms ?? null, cows: cows?.totalCows ?? null, farmers: users?.Farmers ?? null };
}

export type BlogSection = { heading: string; content: string };
export type Blog = {
  sr_no: number;
  title: string;
  description: string;
  sections: BlogSection[];
  cover_image_url: string | null;
  date: string;
  is_active: boolean;
};

const normBlog = (b: Partial<Blog>): Blog => ({
  sr_no: Number(b.sr_no),
  title: b.title || "Untitled",
  description: b.description || "",
  sections: Array.isArray(b.sections) ? b.sections.filter((s) => s && (s.heading || s.content)) : [],
  cover_image_url: b.cover_image_url || null,
  date: b.date || "",
  is_active: b.is_active ?? true,
});

/** Active blogs, newest first. Throws ApiError when the API is unreachable. */
export async function getBlogs(): Promise<Blog[]> {
  const data = await api<Partial<Blog>[]>("/check-blogs-records/", { revalidate: 300 });
  return (Array.isArray(data) ? data : [])
    .map(normBlog)
    .filter((b) => b.is_active)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.sr_no - a.sr_no);
}

/** One active blog, or null when it does not exist or is hidden. */
export async function getBlog(id: number): Promise<Blog | null> {
  try {
    const b = normBlog(await api<Partial<Blog>>(`/check-blog-record/blog/${id}/`, { revalidate: 300 }));
    return b.is_active ? b : null;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const readMinutes = (b: Blog) => {
  const words = [b.description, ...b.sections.map((s) => `${s.heading} ${s.content}`)].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

// export const formatDate = (iso: string) => {
//   const d = new Date(iso);
//   return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
// };
/** "17 December 2026", or the same date in Urdu. Empty for a missing or bad date. */
export const formatDate = (iso: string, lang: Lang = "en") => fmtDate(lang, iso, { day: "numeric", month: "long", year: "numeric" });
