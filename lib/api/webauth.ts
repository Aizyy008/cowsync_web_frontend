/**
 * Sign-in and password reset for the web, through our own server routes. Tokens are set as httpOnly
 * cookies by the server and never reach this code.
 */
import { tk } from "@/lib/i18n";

export type WebUser = { id: number; username: string; first_name: string; last_name: string; full_name: string; role: string; image_url: string | null };

export class WebAuthError extends Error {
  constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

// Messages are marked for translation (tk); the screen that shows them passes them through t().
const OFFLINE = tk("We can't reach CowSync right now. Check your connection and try again.");

async function post<T>(url: string, body: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body), credentials: "same-origin", signal: AbortSignal.timeout(60000) });
  } catch {
    throw new WebAuthError(0, "offline", OFFLINE);
  }
  const d = await r.json().catch(() => null);
  if (!r.ok) {
    const e = d?.error;
    const msg = r.status === 429 ? tk("Too many attempts. Wait a minute and try again.") : (typeof e?.message === "string" && e.message) || (r.status >= 500 ? tk("Something went wrong on our side. Try again in a minute.") : tk("That didn't work. Please try again."));
    throw new WebAuthError(r.status, e?.code || "error", msg, e?.fields || {});
  }
  return d as T;
}

export const webLogin = (username: string, password: string, remember: boolean) => post<{ user: WebUser }>("/api/auth/login", { username, password, remember });

export const resetRequest = (username: string) => post<{ message: string }>("/api/v1/auth/password-reset/request", { username });
export const resetVerify = (username: string, code: string) => post<{ reset_token: string }>("/api/v1/auth/password-reset/verify", { username, code });
export const resetConfirm = (reset_token: string, new_password: string) => post<{ message: string }>("/api/v1/auth/password-reset/confirm", { reset_token, new_password });

/** Website contact form. Saved as a support query; the admin's reply goes to this email. `website` is a honeypot. */
export const sendContact = (body: { name: string; email: string; topic: string; message: string; website: string }) => post<{ ok: true }>("/api/v1/contact", body);
