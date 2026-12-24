"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/public/Icon";
import WeakPasswordNotice from "@/components/console/WeakPasswordNotice";
import { api, signOut, synced, type Me, type Notice } from "@/lib/admin/api";
// import { fmtWhen } from "@/lib/admin/hooks";  // now useFmt().when, in the reader's language
import LangSwitch from "@/components/i18n/LangSwitch";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import ThemeSwitch from "./ThemeSwitch";
import { Avatar, Modal } from "./ui";

type Item = { href: string; label: string; icon: string; tone: string; group: string; count?: "queries" };
export const NAV: Item[] = [
  { href: "/admin", label: tk("Dashboard"), icon: "dashboard", tone: "tone-brand", group: tk("Overview") },
  { href: "/admin/users", label: tk("Users"), icon: "users", tone: "tone-health", group: tk("People") },
  { href: "/admin/farms", label: tk("Farms"), icon: "farm", tone: "tone-herd", group: tk("Operations") },
  { href: "/admin/shops", label: tk("Shops"), icon: "store", tone: "tone-herd", group: tk("Operations") },
  { href: "/admin/medicines", label: tk("Medicines"), icon: "pill", tone: "tone-land", group: tk("Health supplies") },
  { href: "/admin/vets", label: tk("Veterinarians"), icon: "steth", tone: "tone-land", group: tk("Health supplies") },
  { href: "/admin/plans", label: tk("Plans & devices"), icon: "layers", tone: "tone-ins", group: tk("Commerce") },
  { href: "/admin/blog", label: tk("Blog"), icon: "pen", tone: "tone-brand", group: tk("Content & support") },
  { href: "/admin/support", label: tk("Support queries"), icon: "inbox", tone: "tone-brand", group: tk("Content & support"), count: "queries" },
  { href: "/admin/reports", label: tk("Reports"), icon: "chart", tone: "tone-ins", group: tk("Insights") },
  { href: "/admin/activity", label: tk("Activity log"), icon: "history", tone: "tone-ins", group: tk("Insights") },
];
const SETTINGS: Item = { href: "/admin/settings", label: tk("Settings"), icon: "settings", tone: "tone-neutral", group: tk("Account") };

const active = (path: string, href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/"));

// ---------- context: the signed-in admin and live counts ----------
// type Ctx = { me: Me; setMe: (m: Me) => void; openQueries: number; refreshCounts: () => void };
/** sitePaused: the website pause switch (Settings → Website); null until loaded. */
type Ctx = { me: Me; setMe: (m: Me) => void; openQueries: number; refreshCounts: () => void; sitePaused: boolean | null; setSitePaused: (p: boolean) => void };
const AdminCtx = createContext<Ctx | null>(null);
export const useAdmin = () => {
  const c = useContext(AdminCtx);
  if (!c) throw new Error("useAdmin outside AdminShell");
  return c;
};

function useOutside(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open, close, ref]);
}

function NavLink({ item, path, count, onNavigate }: { item: Item; path: string; count?: number; onNavigate?: () => void }) {
  const tr = useT();
  const on = active(path, item.href);
  const label = tr(item.label);
  return (
    <Link href={item.href} className={`nav-item ${item.tone}${on ? " is-active" : ""}`} aria-current={on ? "page" : undefined} title={label} onClick={onNavigate}>
      <span className="nt">
        <Icon name={item.icon} size={17} />
      </span>
      <span className="adm-nl">{label}</span>
      {!!count && (
        <span className="count" aria-label={tr("{n} open", { n: count })}>
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

function Sidebar({ path, openQueries }: { path: string; openQueries: number }) {
  const tr = useT();
  const groups: string[] = [];
  NAV.forEach((n) => !groups.includes(n.group) && groups.push(n.group));
  return (
    <aside className="side adm-side" aria-label={tr("Admin navigation")}>
      <Link className="brandlock" href="/admin">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={34} height={34} />
        <div className="adm-nl">
          <b>CowSync</b>
          <span>{tr("Admin console")}</span>
        </div>
      </Link>
      <nav className="nav">
        {groups.map((g) => (
          <div key={g} className="adm-navgroup">
            {g !== "Overview" && <div className="nav-label">{tr(g)}</div>}
            {NAV.filter((n) => n.group === g).map((n) => (
              <NavLink key={n.href} item={n} path={path} count={n.count === "queries" ? openQueries : undefined} />
            ))}
          </div>
        ))}
      </nav>
      <div className="side-foot">
        <NavLink item={SETTINGS} path={path} />
        <button type="button" className="nav-item tone-neutral adm-navbtn" onClick={() => void signOut()} title={tr("Sign out")}>
          <span className="nt">
            <Icon name="logout" size={17} />
          </span>
          <span className="adm-nl">{tr("Sign out")}</span>
        </button>
      </div>
    </aside>
  );
}

// ---------- top bar pieces ----------
type Found = { users: { id: number; name: string; sub: string }[]; farms: { id: number; name: string; sub: string }[]; shops: { id: number; name: string; sub: string }[] };

function GlobalSearch({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }) {
  const tr = useT();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Found | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const close = useCallback(() => {
    setOpen(false);
    setActive(-1);
    onMobileClose();
  }, [onMobileClose]);
  useOutside(open, close, box);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable && !document.querySelector(".adm-modal")) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (mobileOpen) setTimeout(() => input.current?.focus(), 30);
  }, [mobileOpen]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setRes(null);
      return;
    }
    const ctrl = new AbortController();
    setBusy(true);
    const t = setTimeout(() => {
      api<Found>(`admin/search/?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((d) => (setRes(d), setActive(-1)))
        .catch(() => setRes({ users: [], farms: [], shops: [] }))
        .finally(() => !ctrl.signal.aborted && setBusy(false));
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const groups: { key: keyof Found; title: string; href: string; icon: string }[] = [
    { key: "users", title: tk("Users"), href: "/admin/users?open=", icon: "users" },
    { key: "farms", title: tk("Farms"), href: "/admin/farms?open=", icon: "farm" },
    { key: "shops", title: tk("Shops"), href: "/admin/shops?open=", icon: "store" },
  ];
  const total = res ? res.users.length + res.farms.length + res.shops.length : 0;
  // One flat list for the keyboard: arrows move, Enter opens, Escape closes (WAI-ARIA combobox pattern).
  const flat = res ? groups.flatMap((g) => res[g.key].map((r) => ({ href: `${g.href}${r.id}`, id: `adm-gs-${g.key}-${r.id}` }))) : [];
  const shown = open && q.trim().length >= 2;
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (q) setQ("");
      else input.current?.blur();
      close();
      return;
    }
    if (!shown || !flat.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = flat.length;
      setActive((a) => (e.key === "ArrowDown" ? (a >= n - 1 ? 0 : a + 1) : a <= 0 ? n - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0 && flat[active]) {
      e.preventDefault();
      router.push(flat[active].href);
      close();
    }
  };
  return (
    <div className={`adm-gsearch${mobileOpen ? " is-open" : ""}`} ref={box}>
      <label className="search">
        <span className="sr">{tr("Search users, farms and shops")}</span>
        <Icon name="search" size={16} />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          value={q}
          maxLength={100}
          placeholder={tr("Search users, farms, shops…")}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          aria-expanded={shown}
          aria-controls="adm-gsearch-res"
          aria-activedescendant={shown && active >= 0 && flat[active] ? flat[active].id : undefined}
        />
        <span className="kbd adm-kbd" aria-hidden="true">
          /
        </span>
      </label>
      {mobileOpen && (
        <button type="button" className="iconbtn adm-gs-close" aria-label={tr("Close search")} onClick={() => (setQ(""), close())}>
          <Icon name="x" size={18} />
        </button>
      )}
      {shown && (
        <div className="pop wide adm-gsearch-pop" id="adm-gsearch-res" role="listbox" aria-label={tr("Search results")}>
          {busy && !res ? (
            <p className="adm-pop-note" role="status">{tr("Searching…")}</p>
          ) : total === 0 ? (
            <p className="adm-pop-note" role="status">{tr("Nothing matches “{q}”.", { q: q.trim() })}</p>
          ) : (
            groups.map((g) =>
              res && res[g.key].length ? (
                <div key={g.key} role="group" aria-labelledby={`adm-gs-${g.key}`}>
                  <div className="nav-label" id={`adm-gs-${g.key}`}>{tr(g.title)}</div>
                  {res[g.key].map((r) => {
                    const id = `adm-gs-${g.key}-${r.id}`;
                    const on = flat[active]?.id === id;
                    return (
                    <Link key={r.id} id={id} role="option" aria-selected={on} className={`menu-item${on ? " is-active" : ""}`} href={`${g.href}${r.id}`} onClick={close} tabIndex={-1}>
                      <Icon name={g.icon} size={16} />
                      <span className="adm-mi">
                        <b>{r.name || tr("Unnamed")}</b>
                        <span className="small muted">{r.sub}</span>
                      </span>
                    </Link>
                    );
                  })}
                </div>
              ) : null,
            )
          )}
        </div>
      )}
    </div>
  );
}

// The server writes these two titles in English (admin_views.NotificationsView); unknown ones are shown as sent.
const NEW_ROLE: Record<string, string> = { farmer: tk("New farmer: {name}"), "shop owner": tk("New shop owner: {name}"), customer: tk("New customer: {name}"), admin: tk("New admin: {name}"), user: tk("New user: {name}") };
function noticeTitle(title: string, tr: (en: string, v?: Record<string, string | number>) => string) {
  let m = title.match(/^Support query from (.*)$/);
  if (m) return tr("Support query from {name}", { name: m[1] === "a visitor" ? tr("a visitor") : m[1] });
  m = title.match(/^New ([a-z ]+): (.*)$/);
  if (m && NEW_ROLE[m[1]]) return tr(NEW_ROLE[m[1]], { name: m[2] });
  return title;
}

function Notifications() {
  const tr = useT();
  const fmtWhen = useFmt().when;
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ items: Notice[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(open, close, box);
  const load = useCallback(() => {
    api<{ items: Notice[] }>("admin/notifications/")
      .then((d) => {
        setData(d);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(load, 120000);
    return () => clearInterval(t);
  }, [load]);
  const n = data?.items.length || 0;
  return (
    <div className="adm-popwrap" ref={box}>
      <button type="button" className="iconbtn" aria-label={n ? tr("Notifications, {n} new", { n }) : tr("Notifications")} aria-expanded={open} onClick={() => (setOpen(!open), !open && load())}>
        <Icon name="bell" size={20} />
        {n > 0 && <span className="pip" />}
      </button>
      {open && (
        <div className="pop wide adm-pop" role="region" aria-label={tr("Notifications")}>
          <div className="adm-pop-h">
            <h4>{tr("Notifications")}</h4>
            <span className="small muted">{tr("Last 7 days")}</span>
          </div>
          {failed && !data ? (
            <p className="adm-pop-note">{tr("Notifications didn't load. Check your connection.")}</p>
          ) : !data ? (
            <p className="adm-pop-note">{tr("Loading…")}</p>
          ) : n === 0 ? (
            <p className="adm-pop-note">{tr("You're all caught up: no open queries or new sign-ups this week.")}</p>
          ) : (
            data.items.map((it) => (
              <Link key={`${it.kind}-${it.id}`} className="menu-item adm-notice" href={it.href} onClick={close}>
                <span className={`thumb ${it.kind === "query" ? "tone-health" : "tone-herd"}`}>
                  <Icon name={it.kind === "query" ? "inbox" : "users"} size={16} />
                </span>
                <span className="adm-mi">
                  <b>{noticeTitle(it.title, tr)}</b>
                  <span className={`small muted${it.kind === "query" ? " adm-preview" : ""}`} dir="auto">{it.kind === "query" ? it.text : `${it.text}${it.at ? ` · ${fmtWhen(it.at)}` : ""}`}</span>
                </span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function Account() {
  const { me } = useAdmin();
  const tr = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(open, close, box);
  return (
    <div className="adm-popwrap" ref={box}>
      <button type="button" className="btn btn-ghost adm-acct" aria-label={tr("Account menu")} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Avatar name={me.full_name || me.username} src={me.image_url} />
        <Icon name="down" size={16} />
      </button>
      {open && (
        <div className="pop adm-pop" role="menu">
          <div className="adm-acct-h">
            <Avatar name={me.full_name || me.username} src={me.image_url} size="" />
            <div>
              <b>{me.full_name || me.username}</b>
              <span className="small muted"><bdi>@{me.username}</bdi></span>
            </div>
          </div>
          <div className="lockline">
            <Icon name="shield" size={14} />
            {tr("Full platform access · your actions are logged")}
          </div>
          <Link className="menu-item" role="menuitem" href="/admin/settings" onClick={close}>
            <Icon name="settings" size={16} />
            {tr("Profile & settings")}
          </Link>
          <Link className="menu-item" role="menuitem" href="/admin/settings?tab=security" onClick={close}>
            <Icon name="key" size={16} />
            {tr("Password & security")}
          </Link>
          <div className="menu-sep" />
          <div className="adm-theme-row">
            <span className="small muted" aria-hidden="true">{tr("Theme")}</span>
            <ThemeSwitch label={tr("Theme")} />
          </div>
          <div className="adm-theme-row">
            <span className="small muted" aria-hidden="true">{tr("Language")}</span>
            <LangSwitch mode="toggle" className="theme-seg" />
          </div>
          <div className="menu-sep" />
          <button type="button" role="menuitem" className="menu-item danger" onClick={() => void signOut()}>
            <Icon name="logout" size={16} />
            {tr("Sign out")}
          </button>
        </div>
      )}
    </div>
  );
}

function Synced() {
  const tr = useT();
  const fm = useFmt();
  // const [at, setAt] = useState(synced.at);
  // Starts empty like the server's HTML: a request that lands before hydration had set synced.at, so the first
  // browser render drew a time the server never drew (React error 418, now and then on the slower live site).
  const [at, setAt] = useState(0);
  useEffect(() => {
    const l = (t: number) => setAt(t);
    setAt(synced.at);
    synced.listeners.add(l);
    return () => void synced.listeners.delete(l);
  }, []);
  if (!at) return null;
  return (
    <span className="synced adm-synced" title={tr("Last data from the server")}>
      <span className="livedot" />
      {/* Synced {new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} */}
      {tr("Synced {time}", { time: fm.time(new Date(at).toISOString(), { hour: "2-digit", minute: "2-digit" }) })}
    </span>
  );
}

export function useCrumbs(path: string): { group: string; page: string; extra?: string } {
  const item = [...NAV, SETTINGS].filter((n) => active(path, n.href)).sort((a, b) => b.href.length - a.href.length)[0];
  if (!item) return { group: tk("Admin"), page: tk("Admin") };
  let extra: string | undefined;
  if (path === "/admin/blog/new") extra = tk("New post");
  else if (/^\/admin\/blog\/\d+/.test(path)) extra = tk("Edit post");
  return { group: item.group, page: item.label, extra };
}

function Topbar({ path }: { path: string }) {
  const c = useCrumbs(path);
  const tr = useT();
  const { sitePaused } = useAdmin();
  const [mSearch, setMSearch] = useState(false);
  const closeSearch = useCallback(() => setMSearch(false), []);
  return (
    <header className="topbar adm-top">
      <Link href="/admin" className="adm-top-brand" aria-label={tr("CowSync admin home")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={30} height={30} />
      </Link>
      <nav className="crumbs" aria-label={tr("Breadcrumb")}>
        <span className="adm-crumb-g">{tr(c.group)}</span>
        <Icon name="right" size={14} className="nofill adm-crumb-g" />
        {c.extra ? (
          <>
            <Link href={NAV.find((n) => n.label === c.page)?.href || "/admin"} className="adm-crumb-link">
              {tr(c.page)}
            </Link>
            <Icon name="right" size={14} className="nofill" />
            <b aria-current="page">{tr(c.extra)}</b>
          </>
        ) : (
          <b aria-current="page">{tr(c.page)}</b>
        )}
      </nav>
      <Synced />
      <GlobalSearch mobileOpen={mSearch} onMobileClose={closeSearch} />
      <button type="button" className="iconbtn adm-msearch" aria-label={tr("Search")} onClick={() => setMSearch(true)}>
        <Icon name="search" size={20} />
      </button>
      {/* Never forgotten: shown on every page but Settings, where the Website tab says it. */}
      {sitePaused && !path.startsWith("/admin/settings") && (
        <Link href="/admin/settings?tab=website" className="chip chip-warn adm-paused" title={tr("Visitors see the launching page. Open Settings to resume.")}>
          {tr("Site paused")}
        </Link>
      )}
      <span className="rolebadge adm-role" title={tr("You are signed in as an admin")}>
        <Icon name="lock" size={13} />
        {tr("Admin")}
      </span>
      <Notifications />
      <Account />
    </header>
  );
}

function TabBar({ path, openQueries }: { path: string; openQueries: number }) {
  const tr = useT();
  const [more, setMore] = useState(false);
  const tabs = [
    { href: "/admin", label: tk("Overview"), icon: "dashboard" },
    { href: "/admin/users", label: tk("Users"), icon: "users" },
    { href: "/admin/support", label: tk("Support"), icon: "inbox" },
  ];
  const inMore = !tabs.some((t) => active(path, t.href));
  const rest = NAV.filter((n) => !tabs.some((t) => t.href === n.href));
  return (
    <>
      <nav className="tabbar adm-tabbar" aria-label={tr("Admin sections")}>
        {tabs.map((t) => {
          const on = active(path, t.href);
          return (
            <Link key={t.href} href={t.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
              <span className="tt">
                <Icon name={t.icon} size={20} />
                {t.href === "/admin/support" && openQueries > 0 && <span className="adm-tabpip" aria-label={tr("{n} open", { n: openQueries })} />}
              </span>
              {tr(t.label)}
            </Link>
          );
        })}
        <button type="button" className={inMore ? "on" : ""} aria-haspopup="dialog" onClick={() => setMore(true)}>
          <span className="tt">
            <Icon name="grid" size={20} />
          </span>
          {tr("More")}
        </button>
      </nav>
      <Modal open={more} onClose={() => setMore(false)} title={tr("More")} size="sm">
        <div className="adm-more">
          {[...rest, SETTINGS].map((n) => (
            <NavLink key={n.href} item={n} path={path} onNavigate={() => setMore(false)} />
          ))}
          <button type="button" className="nav-item tone-neutral adm-navbtn" onClick={() => void signOut()}>
            <span className="nt">
              <Icon name="logout" size={17} />
            </span>
            <span>{tr("Sign out")}</span>
          </button>
        </div>
      </Modal>
    </>
  );
}

function Offline() {
  const tr = useT();
  const [off, setOff] = useState(false);
  useEffect(() => {
    const set = () => setOff(!navigator.onLine);
    set();
    window.addEventListener("online", set);
    window.addEventListener("offline", set);
    return () => {
      window.removeEventListener("online", set);
      window.removeEventListener("offline", set);
    };
  }, []);
  if (!off) return null;
  return (
    <div className="alert alert-warn adm-offline" role="status">
      <Icon name="wifioff" size={18} />
      <div>
        <b>{tr("You're offline")}</b>
        <p>{tr("Changes can't be saved until your connection is back.")}</p>
      </div>
    </div>
  );
}

export default function AdminShell({ me: initial, children }: { me: Me; children: ReactNode }) {
  const path = usePathname() || "/admin";
  const tr = useT();
  const router = useRouter();
  const [me, setMe] = useState(initial);
  const [openQueries, setOpenQueries] = useState(0);
  const refreshCounts = useCallback(() => {
    api<{ open_queries: number }>("admin/notifications/")
      .then((d) => setOpenQueries(d.open_queries || 0))
      .catch(() => {});
  }, []);
  useEffect(() => {
    refreshCounts();
  }, [refreshCounts, path]);
  const [sitePaused, setSitePaused] = useState<boolean | null>(null);
  useEffect(() => {
    api<{ paused: boolean }>("admin/site/")
      .then((d) => setSitePaused(!!d.paused))
      .catch(() => {});
  }, []);
  useEffect(() => {
    // Keep the pages snappy: warm up the main sections.
    NAV.forEach((n) => router.prefetch(n.href));
  }, [router]);
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [path]);

  return (
    <AdminCtx.Provider value={{ me, setMe, openQueries, refreshCounts, sitePaused, setSitePaused }}>
      <a href="#adm-main" className="skip">
        {tr("Skip to content")}
      </a>
      <div className="app adm-app">
        <Sidebar path={path} openQueries={openQueries} />
        <div className="main">
          <Topbar path={path} />
          <main id="adm-main" className="page adm-page" ref={mainRef} tabIndex={-1}>
            <Offline />
            <Suspense fallback={null}>
              <WeakPasswordNotice settingsHref="/admin/settings?tab=security" />
            </Suspense>
            {children}
          </main>
        </div>
        <TabBar path={path} openQueries={openQueries} />
      </div>
    </AdminCtx.Provider>
  );
}
