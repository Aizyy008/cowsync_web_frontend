"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import LangSwitch from "@/components/i18n/LangSwitch";
import { localHref, stripLang, tk } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";

export const NAV = [
  { label: tk("Product"), href: "/#features" },
  { label: tk("How it works"), href: "/how-it-works" },
  // { label: "Pricing", href: "/#pricing" }, (back when lib/plans PRICES_ANNOUNCED is on)
  { label: tk("Plans"), href: "/#pricing" },
  { label: tk("Blog"), href: "/blog" },
  { label: tk("About"), href: "/about" },
  { label: tk("Contact"), href: "/contact" },
];

export default function SiteHeader({ dark = true }: { dark?: boolean }) {
  const path = usePathname();
  const t = useT();
  const lang = useLang();
  const to = (href: string) => localHref(lang, href);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  // const active = (href: string) => !href.startsWith("/#") && path?.startsWith(href);
  const active = (href: string) => !href.startsWith("/#") && !!path && stripLang(path).startsWith(href);
  return (
    <header className={`nav3${dark ? " dark" : ""}`}>
      <div className="wrap in">
        <Link href={to("/")} className="brand" aria-label={t("CowSync home")}>
          <img src="/brand/logo.svg" alt="" width={38} height={38} />
          CowSync
        </Link>
        <nav aria-label={t("Main")} className="links">
          {NAV.map((n) => (
            <Link key={n.href} href={to(n.href)} className={active(n.href) ? "on" : ""} aria-current={active(n.href) ? "page" : undefined}>
              {t(n.label)}
            </Link>
          ))}
        </nav>
        {/* Always in view, phones included: someone who reads only Urdu should not have to find a menu first. */}
        <LangSwitch dark={dark} />
        <div className="actions nav-actions">
          <Link className={`btn ${dark ? "btn-ghostdark" : "btn-ghost"}`} href={to("/login")}>{t("Sign in")}</Link>
          <Link className={`btn ${dark ? "btn-hay" : "btn-primary"}`} href={to("/signup")}>{t("Start free")}</Link>
        </div>
        <button className={`menu-btn${dark ? " dark" : ""}`} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t("Close menu") : t("Open menu")} onClick={() => setOpen(!open)}>
          <Icon name={open ? "x" : "menu"} size={22} />
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="mnav" aria-label={t("Mobile")}>
          {NAV.map((n) => (
            <Link key={n.href} href={to(n.href)} onClick={() => setOpen(false)}>{t(n.label)}</Link>
          ))}
          <div className="mnav-actions">
            <Link className="btn btn-secondary btn-lg" href={to("/login")}>{t("Sign in")}</Link>
            <Link className="btn btn-hay btn-lg" href={to("/signup")}>{t("Start free")}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
