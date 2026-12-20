/** Form rules shared by sign-up and password reset. They match the rules the existing app used. */
import { z } from "zod";
import { tk } from "@/lib/i18n";

// Messages are English keys (tk); the field that shows one passes it through t(), so it reads in Urdu too.

export const PASSWORD_RULE = /^(?=.*[A-Za-z]{4,})(?=.*\d{3,})(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
export const PASSWORD_HINT = tk("At least 8 characters: 4 letters, 3 numbers and one of @ $ ! % * ? & #");

export const username = z
  .string()
  .trim()
  .min(5, tk("Use 5 to 25 characters"))
  .max(25, tk("Use 5 to 25 characters"))
  .regex(/^[A-Za-z][A-Za-z0-9._-]*$/, tk("Start with a letter; use letters, numbers, dots, dashes or underscores"));

export const password = z.string().regex(PASSWORD_RULE, PASSWORD_HINT);

/** 0 to 4, for the strength meter. */
export function strength(pw: string) {
  return [pw.length >= 8, /\d{3,}|(\d.*){3,}/.test(pw), /[A-Za-z].*[A-Za-z].*[A-Za-z].*[A-Za-z]/.test(pw), /[@$!%*?&#]/.test(pw)].filter(Boolean).length;
}
export const STRENGTH_LABEL = [tk("Too weak"), tk("Weak"), tk("Fair"), tk("Good"), tk("Strong")];
