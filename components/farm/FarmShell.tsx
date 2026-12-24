"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/public/Icon";
import WeakPasswordNotice from "@/components/console/WeakPasswordNotice";
import ThemeSwitch from "@/components/console/ThemeSwitch";
import { Avatar, Modal } from "@/components/console/ui";
import EmptyArt from "@/components/console/EmptyArt";
import type { Me } from "@/lib/admin/api";
import LangSwitch from "@/components/i18n/LangSwitch";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { ALERT_ICON, ALERT_TONE, alertHref, api, signOut, synced, type Alert, type AlertPage, type Cow, type FarmContext } from "@/lib/farm/api";

/**
 * Farmer workspace frame: sidebar (full above 1024px, icon rail on tablets), top bar with sync time, search,
 * alerts bell and account menu, and a bottom tab bar on phones. Same layout rules as the admin console.
 *
 * `legacy` items open a page outside /farm with a full page load (none left: every farmer page now lives in /farm).
 */
type Item = { href: string; label: string; icon: string; tone: string; group: string; legacy?: boolean; count?: "findings" };
export const NAV: Item[] = [
  // Labels and groups are English keys; tr() shows them in the page language.
  { href: "/farm", label: tk("Dashboard"), icon: "dashboard", tone: "tone-brand", group: tk("Overview") },
  { href: "/farm/farms", label: tk("Farms"), icon: "farm", tone: "tone-herd", group: tk("Herd") },
  { href: "/farm/cows", label: tk("Cows"), icon: "cow", tone: "tone-herd", group: tk("Herd") },
  { href: "/farm/milk", label: tk("Milk records"), icon: "milk", tone: "tone-herd", group: tk("Herd") },
  // { href: "/IoTSensorDetails", label: "Live vitals", icon: "activity", tone: "tone-health", group: "Health", legacy: true },
  { href: "/farm/vitals", label: tk("Live vitals"), icon: "activity", tone: "tone-health", group: tk("Health") },
  // { href: "/IOTDiseaseRecord", label: "Disease records", icon: "shield", tone: "tone-health", group: "Health", legacy: true, count: "findings" },
  { href: "/farm/disease", label: tk("Disease records"), icon: "shield", tone: "tone-health", group: tk("Health"), count: "findings" },
  // { href: "/DiseasePreventions", label: "Disease prevention", icon: "pill", tone: "tone-health", group: "Health", legacy: true },
  { href: "/farm/prevention", label: tk("Disease prevention"), icon: "pill", tone: "tone-health", group: tk("Health") },
  // { href: "/Geofencing", label: "Geofencing", icon: "fence", tone: "tone-land", group: "Land & care", legacy: true },
  { href: "/farm/geofence", label: tk("Geofencing"), icon: "fence", tone: "tone-land", group: tk("Land & care") },
  // { href: "/ContactVeterinary", label: "Veterinarians", icon: "steth", tone: "tone-land", group: "Land & care", legacy: true },
  { href: "/farm/vets", label: tk("Veterinarians"), icon: "steth", tone: "tone-land", group: tk("Land & care") },
  // { href: "/FarmerReports", label: "Reports", icon: "chart", tone: "tone-ins", group: "Insights", legacy: true },
  { href: "/farm/reports", label: tk("Reports"), icon: "chart", tone: "tone-ins", group: tk("Insights") },
];
// const SETTINGS: Item = { href: "/EditProfile", label: "Settings", icon: "settings", tone: "tone-neutral", group: "Account", legacy: true };
const SETTINGS: Item = { href: "/farm/settings", label: tk("Settings"), icon: "settings", tone: "tone-neutral", group: tk("Account") };

const active = (path: string, href: string) => (href === "/farm" ? path === "/farm" : path === href || path.startsWith(href + "/"));

// ---------- context: the signed-in farmer, their farms, farm scope and alerts ----------
type Ctx = {
  me: Me;
  setMe: (m: Me) => void;
  ctx: FarmContext;
  refresh: () => void;
  /** Farm the pages are scoped to, or null for all farms. Kept on this device only. */
  scope: number | null;
  setScope: (id: number | null) => void;
  alerts: AlertPage | null;
  reloadAlerts: () => void;
};
const FarmCtx = createContext<Ctx | null>(null);
export const useFarm = () => {
  const c = useContext(FarmCtx);
  if (!c) throw new Error("useFarm outside FarmShell");
  return c;
};
const SCOPE_KEY = "cs_farm_scope";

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
  const label = tr(item.label);
  const on = active(path, item.href);
  const inner = (
    <>
      <span className="nt">
        <Icon name={item.icon} size={17} />
      </span>
      <span className="adm-nl">{label}</span>
      {!!count && (
        <span className="count" aria-label={tr("{n} open", { n: count })}>
          {count > 99 ? "99+" : count}
        </span>
      )}
    </>
  );
  const cls = `nav-item ${item.tone}${on ? " is-active" : ""}`;
  // Old pages use their own session and layout: a full page load, not client navigation.
  if (item.legacy)
    return (
      <a href={item.href} className={cls} title={label} data-count={count || undefined} onClick={onNavigate}>
        {inner}
      </a>
    );
  return (
    <Link href={item.href} className={cls} aria-current={on ? "page" : undefined} title={label} data-count={count || undefined} onClick={onNavigate}>
      {inner}
    </Link>
  );
}

function FarmSwitch() {
  const tr = useT();
  const { plural } = useFmt();
  const { ctx, scope, setScope } = useFarm();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(open, close, box);
  const cur = ctx.farms.find((f) => f.id === scope) || null;
  if (!ctx.farms.length) return null;
  const sub = cur ? `${cur.location ? cur.location + " · " : ""}${plural(cur.cows, "cow")}` : `${plural(ctx.farms.length, "farm")} · ${plural(ctx.cows, "cow")}`;
  return (
    <div className="adm-popwrap frm-swwrap" ref={box}>
      <button type="button" className="farmsw" aria-haspopup="listbox" aria-expanded={open} aria-label={tr("Showing {farm}. Change farm", { farm: cur ? cur.name : tr("all farms") })} onClick={() => setOpen(!open)}>
        <span className="dot" aria-hidden="true">
          {(cur?.name || tr("All")).slice(0, 1).toUpperCase()}
        </span>
        <span className="frm-swtxt">
          <b>{cur ? cur.name : tr("All farms")}</b>
          <span className="small muted">{sub}</span>
        </span>
        <Icon name="down" size={16} />
      </button>
      {open && (
        <div className="pop frm-swpop" role="listbox" aria-label={tr("Show data for")}>
          {[null, ...ctx.farms].map((f) => {
            const on = (f?.id ?? null) === scope;
            return (
              <button
                key={f?.id ?? "all"}
                type="button"
                role="option"
                aria-selected={on}
                className={`menu-item${on ? " is-active" : ""}`}
                onClick={() => {
                  setScope(f?.id ?? null);
                  close();
                }}
              >
                <Icon name={f ? "farm" : "layers"} size={16} />
                <span className="adm-mi">
                  <b>{f ? f.name : tr("All farms")}</b>
                  <span className="small muted">{f ? plural(f.cows, "cow") : plural(ctx.cows, "cow")}</span>
                </span>
                {on && <Icon name="check" size={16} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PlanCard() {
  const tr = useT();
  const { ctx } = useFarm();
  const p = ctx.plan;
  if (!p) return null;
  const total = Math.max(p.collars_bought || 0, ctx.collars_in_use);
  const pct = total ? Math.round((ctx.collars_in_use / total) * 100) : 0;
  return (
    <div className="plancard">
      <div className="frm-planh">
        <b>{/ plan$/i.test(p.name) ? tr(p.name) : tr("{name} plan", { name: tr(p.name) })}</b>
        <span className={`chip ${p.status === "Active" ? "chip-ok" : "chip-warn"}`}>{tr(p.status)}</span>
      </div>
      {total > 0 && (
        <div className="bar-track" role="img" aria-label={tr("{n} of {total} collars in use", { n: ctx.collars_in_use, total })}>
          <div className="bar-fill" style={{ width: `${pct}%` }} />
        </div>
      )}
      <span className="small muted">{total > 0 ? tr("{n} of {total} collars in use", { n: ctx.collars_in_use, total }) : tr("No collars assigned yet")}</span>
    </div>
  );
}

function Sidebar({ path }: { path: string }) {
  const tr = useT();
  const { ctx } = useFarm();
  const groups: string[] = [];
  NAV.forEach((n) => !groups.includes(n.group) && groups.push(n.group));
  return (
    <aside className="side adm-side" aria-label={tr("Farm navigation")}>
      <Link className="brandlock" href="/farm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={34} height={34} />
        <div className="adm-nl">
          <b>CowSync</b>
          <span>{tr("Farm workspace")}</span>
        </div>
      </Link>
      <FarmSwitch />
      <nav className="nav">
        {groups.map((g) => (
          <div key={g} className="adm-navgroup">
            {g !== "Overview" && <div className="nav-label">{tr(g)}</div>}
            {NAV.filter((n) => n.group === g).map((n) => (
              <NavLink key={n.href} item={n} path={path} count={n.count === "findings" ? ctx.open_findings : undefined} />
            ))}
          </div>
        ))}
      </nav>
      <div className="side-foot">
        <PlanCard />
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

// ---------- top bar ----------
function CowSearch({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }) {
  const tr = useT();
  const { plural } = useFmt();
  const { ctx } = useFarm();
  const [q, setQ] = useState("");
  const [cows, setCows] = useState<Cow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const close = useCallback(() => {
    setOpen(false);
    setSel(-1);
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

  const term = q.trim();
  useEffect(() => {
    if (!term) {
      setCows(null);
      return;
    }
    const ctrl = new AbortController();
    setBusy(true);
    const t = setTimeout(() => {
      api<{ results: Cow[] }>(`farm/cows/?q=${encodeURIComponent(term)}&page_size=6`, { signal: ctrl.signal })
        .then((d) => (setCows(d.results), setSel(-1)))
        .catch(() => setCows([]))
        .finally(() => !ctrl.signal.aborted && setBusy(false));
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  const farms = term ? ctx.farms.filter((f) => `${f.name} ${f.location}`.toLowerCase().includes(term.toLowerCase())).slice(0, 4) : [];
  const flat = [
    ...(cows || []).map((c) => ({ id: `frm-gs-c${c.id}`, href: `/farm/cows?open=${c.id}` })),
    ...farms.map((f) => ({ id: `frm-gs-f${f.id}`, href: `/farm/farms?open=${f.id}` })),
  ];
  const shown = open && !!term;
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
      setSel((a) => (e.key === "ArrowDown" ? (a >= n - 1 ? 0 : a + 1) : a <= 0 ? n - 1 : a - 1));
    } else if (e.key === "Enter" && sel >= 0 && flat[sel]) {
      e.preventDefault();
      router.push(flat[sel].href);
      close();
    }
  };
  const isOn = (id: string) => flat[sel]?.id === id;
  return (
    <div className={`adm-gsearch${mobileOpen ? " is-open" : ""}`} ref={box}>
      <label className="search">
        <span className="sr">{tr("Search cows and farms")}</span>
        <Icon name="search" size={16} />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          value={q}
          maxLength={60}
          placeholder={tr("Search a cow tag, name or farm…")}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          aria-expanded={shown}
          aria-controls="frm-gsearch-res"
          aria-activedescendant={shown && sel >= 0 && flat[sel] ? flat[sel].id : undefined}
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
        <div className="pop wide adm-gsearch-pop" id="frm-gsearch-res" role="listbox" aria-label={tr("Search results")}>
          {busy && !cows ? (
            <p className="adm-pop-note" role="status">
              {tr("Searching…")}
            </p>
          ) : flat.length === 0 ? (
            <p className="adm-pop-note" role="status">
              {tr("No cow or farm matches “{term}”.", { term })}
            </p>
          ) : (
            <>
              {!!cows?.length && (
                <div role="group" aria-labelledby="frm-gs-cows">
                  <div className="nav-label" id="frm-gs-cows">
                    {tr("Cows")}
                  </div>
                  {cows.map((c) => {
                    const id = `frm-gs-c${c.id}`;
                    return (
                      <Link key={c.id} id={id} role="option" aria-selected={isOn(id)} className={`menu-item${isOn(id) ? " is-active" : ""}`} href={`/farm/cows?open=${c.id}`} onClick={close} tabIndex={-1}>
                        <Icon name="cow" size={16} />
                        <span className="adm-mi">
                          <b>{c.label}</b>
                          <span className="small muted">
                            {tr(c.breed)} · {c.farm.name}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
              {!!farms.length && (
                <div role="group" aria-labelledby="frm-gs-farms">
                  <div className="nav-label" id="frm-gs-farms">
                    {tr("Farms")}
                  </div>
                  {farms.map((f) => {
                    const id = `frm-gs-f${f.id}`;
                    return (
                      <Link key={f.id} id={id} role="option" aria-selected={isOn(id)} className={`menu-item${isOn(id) ? " is-active" : ""}`} href={`/farm/farms?open=${f.id}`} onClick={close} tabIndex={-1}>
                        <Icon name="farm" size={16} />
                        <span className="adm-mi">
                          <b>{f.name}</b>
                          <span className="small muted">{f.location || plural(f.cows, "cow")}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** One alert row: used by the bell and the phone sheet. Opening it marks it read. */
export function AlertRow({ a, onOpen }: { a: Alert; onOpen?: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const { reloadAlerts } = useFarm();
  const href = alertHref(a);
  const open = () => {
    if (!a.read) void api(`farm/alerts/${a.id}/read/`, { method: "POST" }).then(reloadAlerts, () => {});
    onOpen?.();
  };
  const inner = (
    <>
      <span className={`thumb ${ALERT_TONE[a.kind]}`}>
        <Icon name={ALERT_ICON[a.kind]} size={16} />
      </span>
      <span className="adm-mi">
        <b>{a.title}</b>
        <span className="small muted frm-alert-sub">
          {a.severity === "high" && <span className="frm-sev">{tr("Urgent")}</span>}
          {fm.when(a.updated_at || a.created_at)}
        </span>
      </span>
      {!a.read && <span className="frm-unread" aria-label={tr("Unread")} />}
    </>
  );
  return href.startsWith("/farm") ? (
    <Link className="menu-item adm-notice" href={href} onClick={open}>
      {inner}
    </Link>
  ) : (
    <a className="menu-item adm-notice" href={href} onClick={open}>
      {inner}
    </a>
  );
}

export function AlertList({ onOpen }: { onOpen?: () => void }) {
  const tr = useT();
  const { alerts } = useFarm();
  if (!alerts) return <p className="adm-pop-note">{tr("Loading…")}</p>;
  if (!alerts.results.length)
    return (
      <div className="empty frm-pop-empty">
        <EmptyArt kind="calm" />
        <p>{tr("Nothing needs you right now. Fence breaches, unusual vitals, offline collars, new disease findings and milk drops show up here.")}</p>
      </div>
    );
  return (
    <>
      {alerts.results.slice(0, 20).map((a) => (
        <AlertRow key={a.id} a={a} onOpen={onOpen} />
      ))}
    </>
  );
}

function MarkAll() {
  const tr = useT();
  const { alerts, reloadAlerts } = useFarm();
  const [busy, setBusy] = useState(false);
  if (!alerts?.unread) return null;
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        api("farm/alerts/read-all/", { method: "POST" })
          .then(reloadAlerts, () => {})
          .finally(() => setBusy(false));
      }}
    >
      {tr("Mark all read")}
    </button>
  );
}

function Bell() {
  const tr = useT();
  const { alerts } = useFarm();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(open, close, box);
  const n = alerts?.unread || 0;
  // Phones use the Alerts tab in the bottom bar instead (styles/farm.css hides this one there).
  return (
    <div className="adm-popwrap frm-bell" ref={box}>
      <button type="button" className="iconbtn" aria-label={n ? tr("Alerts, {n} unread", { n }) : tr("Alerts")} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="bell" size={20} />
        {n > 0 && <span className="pip" />}
      </button>
      {open && (
        <div className="pop wide adm-pop" role="region" aria-label={tr("Alerts")}>
          <div className="adm-pop-h">
            <h4>{tr("Alerts")}</h4>
            <MarkAll />
          </div>
          <AlertList onOpen={close} />
          <Link className="adm-pop-all" href="/farm/alerts" onClick={close}>
            {tr("See all alerts")}
            <Icon name="right" size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}

function Account() {
  const tr = useT();
  const { me } = useFarm();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(open, close, box);
  const name = me.full_name || me.username;
  return (
    <div className="adm-popwrap" ref={box}>
      <button type="button" className="btn btn-ghost adm-acct" aria-label={tr("Account menu")} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Avatar name={name} src={me.image_url} />
        <Icon name="down" size={16} />
      </button>
      {open && (
        <div className="pop adm-pop" role="menu">
          <div className="adm-acct-h">
            <Avatar name={name} src={me.image_url} size="" />
            <div>
              <b>{name}</b>
              <span className="small muted ltr">@{me.username}</span>
            </div>
          </div>
          <div className="lockline">
            <Icon name="shield" size={14} />
            {tr("You see only your own farms")}
          </div>
          <Link className="menu-item" role="menuitem" href={SETTINGS.href} onClick={() => setOpen(false)}>
            <Icon name="settings" size={16} />
            {tr("Profile & settings")}
          </Link>
          <div className="menu-sep" />
          <div className="adm-theme-row">
            <span className="small muted" aria-hidden="true">
              {tr("Theme")}
            </span>
            <ThemeSwitch label={tr("Theme")} />
          </div>
          <div className="adm-theme-row">
            <span className="small muted" aria-hidden="true">
              {tr("Language")}
            </span>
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
      {tr("Synced {time}", { time: fm.time(new Date(at).toISOString(), { hour: "2-digit", minute: "2-digit" }) })}
    </span>
  );
}

function Topbar({ path }: { path: string }) {
  const tr = useT();
  // Pages outside the sidebar list still get their own name in the breadcrumb (and the phone header).
  const pages: Item[] = [
    ...NAV,
    SETTINGS,
    { href: "/farm/activity", label: tk("Activity"), icon: "history", tone: "tone-neutral", group: tk("Account") },
    { href: "/farm/alerts", label: tk("Alerts"), icon: "bell", tone: "tone-alert", group: tk("Overview") },
  ];
  const item = pages.filter((n) => !n.legacy && active(path, n.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const [mSearch, setMSearch] = useState(false);
  const closeSearch = useCallback(() => setMSearch(false), []);
  return (
    <header className="topbar adm-top">
      <Link href="/farm" className="adm-top-brand" aria-label={tr("Farm workspace home")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.svg" alt="" width={30} height={30} />
      </Link>
      <nav className="crumbs" aria-label={tr("Breadcrumb")}>
        <span className="adm-crumb-g">{tr(item?.group || "Farm")}</span>
        <Icon name="right" size={14} className="nofill adm-crumb-g" />
        <b aria-current="page">{tr(item?.label || "Farm workspace")}</b>
      </nav>
      <Synced />
      <CowSearch mobileOpen={mSearch} onMobileClose={closeSearch} />
      <button type="button" className="iconbtn adm-msearch" aria-label={tr("Search")} onClick={() => setMSearch(true)}>
        <Icon name="search" size={20} />
      </button>
      <span className="rolebadge adm-role" title={tr("You are signed in as a farm owner")}>
        <Icon name="cow" size={13} />
        {tr("Farmer")}
      </span>
      <Bell />
      <Account />
    </header>
  );
}

function TabBar({ path }: { path: string }) {
  const tr = useT();
  const { alerts } = useFarm();
  const [more, setMore] = useState(false);
  const [sheet, setSheet] = useState(false);
  const tabs = [
    { href: "/farm", label: tr("Home"), icon: "dashboard" },
    { href: "/farm/cows", label: tr("Cows"), icon: "cow" },
    { href: "/farm/milk", label: tr("Milk"), icon: "milk" },
  ];
  const inMore = !tabs.some((t) => active(path, t.href));
  const rest = NAV.filter((n) => !tabs.some((t) => t.href === n.href));
  const n = alerts?.unread || 0;
  return (
    <>
      <nav className="tabbar adm-tabbar" aria-label={tr("Farm sections")}>
        {tabs.map((t) => {
          const on = active(path, t.href);
          return (
            <Link key={t.href} href={t.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
              <span className="tt">
                <Icon name={t.icon} size={20} />
              </span>
              {t.label}
            </Link>
          );
        })}
        <button type="button" aria-haspopup="dialog" onClick={() => setSheet(true)} aria-label={n ? tr("Alerts, {n} unread", { n }) : tr("Alerts")}>
          <span className="tt">
            <Icon name="bell" size={20} />
            {n > 0 && <span className="adm-tabpip" />}
          </span>
          {tr("Alerts")}
        </button>
        <button type="button" className={inMore ? "on" : ""} aria-haspopup="dialog" onClick={() => setMore(true)}>
          <span className="tt">
            <Icon name="grid" size={20} />
          </span>
          {tr("More")}
        </button>
      </nav>
      <Modal
        open={sheet}
        onClose={() => setSheet(false)}
        title={tr("Alerts")}
        size="sm"
        footer={
          <>
            <Link className="btn btn-secondary btn-sm" href="/farm/alerts" onClick={() => setSheet(false)}>
              {tr("See all")}
            </Link>
            <MarkAll />
          </>
        }
      >
        <div className="frm-sheetlist">
          <AlertList onOpen={() => setSheet(false)} />
        </div>
      </Modal>
      <Modal open={more} onClose={() => setMore(false)} title={tr("More")} size="sm">
        <div className="adm-more">
          <FarmSwitch />
          {[...rest, SETTINGS].map((it) => (
            <NavLink key={it.href} item={it} path={path} onNavigate={() => setMore(false)} />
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
        <p>{tr("Records can't be saved until your connection is back.")}</p>
      </div>
    </div>
  );
}

const ALERT_POLL_MS = 30000;

export default function FarmShell({ me: initialMe, initial, children }: { me: Me; initial: FarmContext; children: ReactNode }) {
  const tr = useT();
  const path = usePathname() || "/farm";
  const [me, setMe] = useState(initialMe);
  const router = useRouter();
  const [ctx, setCtx] = useState(initial);
  const [scope, setScopeState] = useState<number | null>(null);
  const [alerts, setAlerts] = useState<AlertPage | null>(null);

  // Farm scope is a per-device preference; an id that is no longer one of the farmer's farms is dropped.
  useEffect(() => {
    const raw = Number(localStorage.getItem(SCOPE_KEY) || 0);
    if (raw && initial.farms.some((f) => f.id === raw)) setScopeState(raw);
  }, [initial.farms]);
  const setScope = useCallback((id: number | null) => {
    setScopeState(id);
    try {
      if (id) localStorage.setItem(SCOPE_KEY, String(id));
      else localStorage.removeItem(SCOPE_KEY);
    } catch {}
  }, []);

  const refresh = useCallback(() => {
    api<FarmContext>("farm/context/")
      .then((c) => {
        setCtx(c);
        if (scope && !c.farms.some((f) => f.id === scope)) setScope(null);
      })
      .catch(() => {});
  }, [scope, setScope]);

  // Alerts: polled every 30 s while the tab is visible. The server answers 304 when nothing changed (ETag),
  // and the browser turns that into the cached list, so a quiet farm costs almost nothing.
  const loadAlerts = useCallback(() => {
    api<AlertPage>("farm/alerts/?state=open&page_size=20")
      .then(setAlerts)
      .catch(() => {});
  }, []);
  useEffect(() => {
    loadAlerts();
    let t = setInterval(loadAlerts, ALERT_POLL_MS);
    const vis = () => {
      clearInterval(t);
      if (document.visibilityState === "visible") {
        loadAlerts();
        t = setInterval(loadAlerts, ALERT_POLL_MS);
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [loadAlerts]);

  useEffect(() => {
    NAV.filter((n) => !n.legacy).forEach((n) => router.prefetch(n.href));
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
    <FarmCtx.Provider value={{ me, setMe, ctx, refresh, scope, setScope, alerts, reloadAlerts: loadAlerts }}>
      <a href="#frm-main" className="skip">
        {tr("Skip to content")}
      </a>
      <div className="app adm-app">
        <Sidebar path={path} />
        <div className="main">
          <Topbar path={path} />
          <main id="frm-main" className="page adm-page" ref={mainRef} tabIndex={-1}>
            <Offline />
            <Suspense fallback={null}>
              <WeakPasswordNotice settingsHref="/farm/settings?tab=security" />
            </Suspense>
            {children}
          </main>
        </div>
        <TabBar path={path} />
      </div>
    </FarmCtx.Provider>
  );
}
