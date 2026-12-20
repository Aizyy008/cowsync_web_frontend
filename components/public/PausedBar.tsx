"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";

/**
 * Only for a signed-in admin while the website is paused: a slim bar saying visitors see the launching page.
 * The role cookie is a routing hint and grants nothing; this bar only informs.
 */
export default function PausedBar() {
  const path = usePathname();
  const t = useT();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!/(?:^|;\s*)cs_role=Admin(?:;|$)/.test(document.cookie)) return;
    const ctrl = new AbortController();
    fetch("/api/site-status", { cache: "no-store", signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPaused(d?.paused === true))
      .catch(() => {});
    return () => ctrl.abort();
  }, [path]);
  if (!paused) return null;
  return (
    <div className="paused-bar" role="status">
      <span>{t("Paused: visitors see the launching page.")}</span>
      <a href="/admin/settings?tab=website">{t("Manage")}</a>
    </div>
  );
}
