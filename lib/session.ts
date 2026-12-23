/**
 * Where each web role lands after sign-in.
 *
 * Both workspaces (admin console at /admin, farmer workspace at /farm) now use the httpOnly cookie session
 * set by /api/auth/login. The old farmer pages read a `jwt` cookie and localStorage keys; they now redirect
 * to /farm, so nothing writes those keys any more.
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

// export const WEB_ROLES = { Farmer: "/FarmOwnerDashboard", Admin: "/admin" } as const;
export const WEB_ROLES = { Farmer: "/farm", Admin: "/admin" } as const;
export type WebRole = keyof typeof WEB_ROLES;
export const isWebRole = (r: unknown): r is WebRole => r === "Farmer" || r === "Admin";

// Retired: no caller left, and it put the token in localStorage where page scripts can read it.
// /** Old farmer pages only (best effort at sign-in). Goes once every farmer page lives under /farm. */
// export function saveSession(d: LoginResponse, extra: Record<string, string>, remember: boolean) {
//   const secure = typeof window !== "undefined" && window.location.protocol === "https:";
//   Cookies.set("jwt", d.jwt, { ...(remember ? { expires: 7 } : {}), sameSite: "lax", secure });
//   const put = (k: string, v: unknown) => localStorage.setItem(k, v == null ? "" : String(v));
//   put("jwt", d.jwt);
//   put("user_fullname", d.user_fullname);
//   put("user_role", d.user_role);
//   put("user_username", d.user_username);
//   put("user_email", d.user_email);
//   put("user_contactNo", d.user_contact_no);
//   put("user_firstName", d.user_first_name);
//   put("user_lastName", d.user_last_name);
//   put("user_image", d.user_image);
//   put("user_image_url", d.user_image_url);
//   put("login_user_id", d.user_id);
//   Object.entries(extra).forEach(([k, v]) => put(k, v));
//   put("isAuthenticated", "true");
// }

/**
 * Where a signed-in user should go, or null when there is no web session.
 * Uses the readable cs_role hint; the httpOnly tokens are checked again by middleware, the layouts and Django.
 */
export function existingSessionTarget(): string | null {
  if (typeof window === "undefined") return null;
  const role = Cookies.get("cs_role");
  return isWebRole(role) ? WEB_ROLES[role] : null;
  // Old farmer session (jwt cookie + localStorage), before the farmer workspace moved to cookies:
  // if (!Cookies.get("jwt")) return null;
  // const role = localStorage.getItem("user_role");
  // return isWebRole(role) ? WEB_ROLES[role] : null;
}
