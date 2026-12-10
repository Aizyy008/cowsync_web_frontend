/** Account endpoints used by the sign-in, sign-up and password-reset pages. */
import { api, ApiError } from "./public";
import type { LoginResponse } from "../session";

export const login = (username: string, password: string) => api<LoginResponse>("/login/", { method: "POST", body: { username, password } });

export const adminId = (username: string) => api<{ user_id: number }>(`/get-user-id/${encodeURIComponent(username)}/`);

export const farmerId = (username: string) => api<{ id: number }>("/check-farmerID/", { method: "POST", body: { username } });

export type SignupBody = {
  username: string;
  first_name: string;
  last_name: string;
  contact_no: string;
  email: string;
  password: string;
  confirm_password: string;
};

export const signup = (b: SignupBody) => api<{ id: number }>("/signup/", { method: "POST", body: { ...b, role: "Farmer", place_name: "", place_location: "" } });

export const emailForUsername = (username: string) => api<{ email: string }>(`/get-user-email-by-username/${encodeURIComponent(username)}/`);

/** Sends the reset code. The response body is ignored on purpose: the code never touches the browser. */
export const sendResetCode = async (email: string) => {
  await api<unknown>(`/send_otp/${encodeURIComponent(email)}/`);
};

export const verifyResetCode = (email: string, code: string) => api<unknown>(`/verify_otp/email/${encodeURIComponent(email)}/otp/${encodeURIComponent(code)}/`);

/**
 * The backend only offers this path-style endpoint today (audit BE-01: it does not check the code,
 * and the password travels in the URL). We encode the password so symbols like # and ? no longer
 * break it; the server-side fix is a backend follow-up.
 */
export const setNewPassword = (username: string, password: string) =>
  api<unknown>(`/update-user-password/${encodeURIComponent(username)}/password/${encodeURIComponent(password)}/`, { method: "PUT" });

export const sendQuery = (full_name: string, email: string, message: string) => api<unknown>("/send-query/", { method: "POST", body: { full_name, email, message } });

export { ApiError };

/** Mask an email for display: ali.raza@example.com -> a••••@example.com */
export const maskEmail = (e: string) => {
  const [u, d] = e.split("@");
  return d ? `${u.slice(0, 1)}••••@${d}` : "your email";
};
