/**
 * One place for configuration. Nothing here is hard-coded: values come from the
 * environment (Vercel project settings in deployments, .env.local in development,
 * pulled with `npm run env:pull`). See .env.example for the full list.
 *
 * Only NEXT_PUBLIC_* values may be read in the browser. Secrets (Stripe keys,
 * webhook secret) are read in server routes only and must never get that prefix.
 */
const trim = (v: string | undefined) => (v || "").trim().replace(/\/+$/, "");

/** Public site origin, for metadata and Stripe return URLs. */
export const SITE_URL =
  trim(process.env.NEXT_PUBLIC_SITE_URL) ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  `http://localhost:${process.env.PORT || 3000}`;

/** Django API base URL. Empty means "not configured": callers show a friendly error. */
export const API_BASE = trim(process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL);

/** Card checkout through Stripe. Off until Stripe keys are configured; paid plans then link to the contact form. */
export const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

/** Google Search Console HTML-tag token (the content="..." value). Optional: DNS verification needs no code. */
export const GOOGLE_SITE_VERIFICATION = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "").trim();

/** Browser key for Google Maps. Restrict it by HTTP referrer in Google Cloud. */
export const MAPS_API_KEY = process.env.NEXT_PUBLIC_MAPS_API_KEY || "";
