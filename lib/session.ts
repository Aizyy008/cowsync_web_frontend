/**
 * Browser session used by the existing Farmer and Admin workspaces.
 *
 * The workspaces still read these localStorage keys and the `jwt` cookie, so login keeps
 * writing exactly the same keys. Moving to httpOnly cookies (audit FE-01/FE-02) needs the
 * backend to verify tokens first and is tracked as a follow-up. What changed here:
 * - nothing sensitive beyond the existing keys is stored (no passwords, no OTPs);
 * - the cookie is Secure on https and SameSite=Lax, and only persists when the
 *   user chooses "Keep me signed in".
 */
import Cookies from "js-cookie";

export type LoginResponse = {
  jwt: string;
  user_fullname: string;
  user_role: string;
  user_id: number | string;
  user_username: string;
  user_first_name: string;
  user_last_name: string;
  user_contact_no: string;
  user_email: string;
  user_image: string | null;
  user_image_url: string | null;
};

export const WEB_ROLES = { Farmer: "/FarmOwnerDashboard", Admin: "/admin" } as const;
export type WebRole = keyof typeof WEB_ROLES;
export const isWebRole = (r: unknown): r is WebRole => r === "Farmer" || r === "Admin";

export function saveSession(d: LoginResponse, extra: Record<string, string>, remember: boolean) {
  const secure = typeof window !== "undefined" && window.location.protocol === "https:";
  Cookies.set("jwt", d.jwt, { ...(remember ? { expires: 7 } : {}), sameSite: "lax", secure });
  const put = (k: string, v: unknown) => localStorage.setItem(k, v == null ? "" : String(v));
  put("jwt", d.jwt);
  put("user_fullname", d.user_fullname);
  put("user_role", d.user_role);
  put("user_username", d.user_username);
  put("user_email", d.user_email);
  put("user_contactNo", d.user_contact_no);
  put("user_firstName", d.user_first_name);
  put("user_lastName", d.user_last_name);
  put("user_image", d.user_image);
  put("user_image_url", d.user_image_url);
  put("login_user_id", d.user_id);
  Object.entries(extra).forEach(([k, v]) => put(k, v));
  put("isAuthenticated", "true");
}

/**
 * Where a signed-in user should go, or null when there is no web session.
 * Admins: the readable cs_role hint (the httpOnly tokens are checked again by middleware and the server).
 */
export function existingSessionTarget(): string | null {
  if (typeof window === "undefined") return null;
  if (Cookies.get("cs_role") === "Admin") return WEB_ROLES.Admin;
  if (!Cookies.get("jwt")) return null;
  const role = localStorage.getItem("user_role");
  return isWebRole(role) ? WEB_ROLES[role] : null;
}
