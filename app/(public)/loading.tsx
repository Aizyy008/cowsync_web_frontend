"use client";
import Loader from "@/components/brand/Loader";
import { useT } from "@/lib/i18n/client";

// export default function Loading() {
//   return <Loader dark label="Loading…" />;
// }

/** Route loader for the public site, in the page's language (from the provider in PublicRoot). */
export default function Loading() {
  const t = useT();
  return <Loader dark label={t("Loading…")} />;
}
