"use client";
/**
 * Asks an account whose password predates the current rule to choose a new one.
 * Sign-in sets the readable `cs_pwweak` hint (Django only says yes or no; the password never leaves it).
 * A successful change clears the cookie on the server and fires `cs:pw-changed` so this hides at once.
 * Hidden on the security tab itself, where the change form already is.
 */
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/public/Icon";
import { useT } from "@/lib/i18n/client";

const COOKIE = "cs_pwweak";
export const PW_CHANGED_EVENT = "cs:pw-changed";

const hasHint = () => typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${COOKIE}=1`);

/** Call after a password change succeeds: clears the hint here and tells the notice to hide. */
export function passwordChanged() {
  document.cookie = `${COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
  window.dispatchEvent(new Event(PW_CHANGED_EVENT));
}

export default function WeakPasswordNotice({ settingsHref }: { settingsHref: string }) {
  const tr = useT();
  const [weak, setWeak] = useState(false);
  const path = usePathname() || "";
  const tab = useSearchParams()?.get("tab");
  useEffect(() => {
    setWeak(hasHint());
    const off = () => setWeak(false);
    window.addEventListener(PW_CHANGED_EVENT, off);
    return () => window.removeEventListener(PW_CHANGED_EVENT, off);
  }, []);
  const base = settingsHref.split("?")[0];
  if (!weak || (path === base && tab === "security")) return null;
  return (
    <div className="alert alert-warn adm-offline adm-pwweak" role="status">
      <Icon name="lock" size={18} />
      <div>
        <b>{tr("Your password is older than our current rule")}</b>
        <p>
          {tr("Pick a stronger one to keep this account safe.")}{" "}
          <Link href={settingsHref}>{tr("Update it in Security settings")}</Link>
        </p>
      </div>
    </div>
  );
}
