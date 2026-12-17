"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export const NAV = [
  { label: "Product", href: "/#features" },
  { label: "How it works", href: "/how-it-works" },
  // { label: "Pricing", href: "/#pricing" }, (back when lib/plans PRICES_ANNOUNCED is on)
  { label: "Plans", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function SiteHeader({ dark = true }: { dark?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const active = (href: string) => !href.startsWith("/#") && path?.startsWith(href);
  return (
    <header className={`nav3${dark ? " dark" : ""}`}>
      <div className="wrap in">
        <Link href="/" className="brand" aria-label="CowSync home">
          <img src="/brand/logo.svg" alt="" width={38} height={38} />
          CowSync
        </Link>
        <nav aria-label="Main" className="links">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={active(n.href) ? "on" : ""} aria-current={active(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="actions nav-actions">
          <Link className={`btn ${dark ? "btn-ghostdark" : "btn-ghost"}`} href="/login">Sign in</Link>
          <Link className={`btn ${dark ? "btn-hay" : "btn-primary"}`} href="/signup">Start free</Link>
        </div>
        <button className={`menu-btn${dark ? " dark" : ""}`} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <Icon name={open ? "x" : "menu"} size={22} />
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="mnav" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
          <div className="mnav-actions">
            <Link className="btn btn-secondary btn-lg" href="/login">Sign in</Link>
            <Link className="btn btn-hay btn-lg" href="/signup">Start free</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
