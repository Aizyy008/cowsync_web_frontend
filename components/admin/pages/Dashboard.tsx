"use client";
import Link from "next/link";
import { Icon } from "@/components/public/Icon";
import type { Dashboard as D } from "@/lib/admin/api";
// import { fmtNum, fmtRs, fmtWhen, useApi } from "@/lib/admin/hooks";
import { useApi, useMounted } from "@/lib/admin/hooks";
import { useFmt, useT } from "@/lib/i18n/client";
import { LineChart, RoleSplit } from "../charts";
import { useAdmin } from "../AdminShell";
import { Avatar, EmptyState, ErrorState } from "../ui";

function Stat({ icon, tone, label, value, sub }: { icon: string; tone: string; label: string; value: string; sub: React.ReactNode }) {
  return (
    <div className="card stat">
      <span className="k">
        <span className={`ib ${tone}`}>
          <Icon name={icon} size={16} />
        </span>
        {label}
      </span>
      <span className="v">{value}</span>
      <span className="stat-sub">{sub}</span>
    </div>
  );
}

const pct = (v: number) => `${Math.round(v)}%`;

export default function Dashboard() {
  const { me } = useAdmin();
  const tr = useT();
  const f = useFmt();
  const fmtNum = f.num;
  const fmtRs = f.rs;
  const { data: d, error, reload } = useApi<D>("admin/dashboard/");
  // const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  // const today = f.date(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" });
  // Today in the admin's own time zone, only in the browser (the server's UTC day differs after midnight in Pakistan).
  const mounted = useMounted();
  const today = mounted ? f.date(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" }) : "";

  if (error && !d)
    return (
      <>
        <div className="pagehead">
          <div>
            <h1>{tr("Platform overview")}</h1>
          </div>
        </div>
        <div className="card">
          <ErrorState error={error} onRetry={reload} />
        </div>
      </>
    );

  const attention: string[] = [];
  // if (d?.queries.open) attention.push(`${d.queries.open} support ${d.queries.open === 1 ? "query is" : "queries are"} waiting for a reply`);
  // if (d?.users.blocked) attention.push(`${d.users.blocked} blocked ${d.users.blocked === 1 ? "account" : "accounts"} to review`);
  if (d?.queries.open) attention.push(tr(d.queries.open === 1 ? "{n} support query is waiting for a reply" : "{n} support queries are waiting for a reply", { n: fmtNum(d.queries.open) }));
  if (d?.users.blocked) attention.push(tr(d.users.blocked === 1 ? "{n} blocked account to review" : "{n} blocked accounts to review", { n: fmtNum(d.users.blocked) }));

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Platform overview")}</h1>
          {/* <p>{tr("{today} · welcome back, {name}", { today, name: me.first_name || me.username })}</p> */}
          <p>{today ? tr("{today} · welcome back, {name}", { today, name: me.first_name || me.username }) : tr("Welcome back, {name}", { name: me.first_name || me.username })}</p>
        </div>
        <div className="actions">
          <Link className="btn btn-secondary" href="/admin/reports">
            <Icon name="download" size={16} />
            {tr("Export")}
          </Link>
          <Link className="btn btn-primary" href="/admin/users">
            <Icon name="users" size={16} />
            {tr("Manage users")}
          </Link>
        </div>
      </div>

      {d && attention.length > 0 && (
        <div className="alert alert-warn" style={{ alignItems: "center" }}>
          <Icon name="alert" size={18} />
          <div style={{ flex: 1 }}>
            <b>{tr(attention.length === 1 ? "{n} thing needs attention" : "{n} things need attention", { n: attention.length })}</b>
            <p>{attention.join(" · ")}</p>
          </div>
          {d.queries.open > 0 ? (
            <Link className="btn btn-secondary btn-sm" href="/admin/support">
              {tr("Open queries")}
            </Link>
          ) : (
            <Link className="btn btn-secondary btn-sm" href="/admin/users?tab=blocked">
              {tr("Review")}
            </Link>
          )}
        </div>
      )}

      <div className="grid g4">
        {!d ? (
          [0, 1, 2, 3].map((k) => <div key={k} className="card sk adm-statsk" aria-hidden="true" />)
        ) : (
          <>
            <Stat
              icon="users"
              tone="tone-health"
              label={tr("Users")}
              value={fmtNum(d.users.total)}
              sub={
                <span className={d.users.today ? "trend up" : ""}>
                  {d.users.today ? <Icon name="trend" size={14} className="nofill" /> : null}{tr("+{a} today · +{b} this month", { a: fmtNum(d.users.today), b: fmtNum(d.users.this_month) })}
                </span>
              }
            />
            <Stat icon="farm" tone="tone-herd" label={tr("Farms")} value={fmtNum(d.farms)} sub={tr(d.cows === 1 ? "{n} cow recorded" : "{n} cows recorded", { n: fmtNum(d.cows) })} />
            <Stat icon="store" tone="tone-land" label={tr("Shops")} value={fmtNum(d.shops)} sub={tr("{n} open now", { n: fmtNum(d.shops_open) })} />
            <Stat icon="layers" tone="tone-ins" label={tr("Active subscriptions")} value={fmtNum(d.subscriptions.active)} sub={tr("{n} collars sold · {money}", { n: fmtNum(d.devices_sold), money: fmtRs(d.revenue) })} />
          </>
        )}
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>{tr("New users")}</h3>
              <p>{tr("Sign-ups per month · hover for values")}</p>
            </div>
            <Link className="btn btn-ghost btn-sm" href="/admin/reports">
              {tr("Report")}
              <Icon name="right" size={14} className="nofill" />
            </Link>
          </div>
          <div className="card-b">{d ? <LineChart series={[{ name: tr("New users"), color: "var(--s2)", data: d.signups }]} unit={tr("new users")} label={tr("New users per month, last 6 months")} /> : <div className="sk" style={{ height: 200 }} />}</div>
        </div>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>{tr("Users by role")}</h3>
              <p>{d ? tr(d.users.total === 1 ? "{n} account" : "{n} accounts", { n: fmtNum(d.users.total) }) : tr("Loading…")}</p>
            </div>
          </div>
          <div className="card-b">{d ? <RoleSplit byRole={d.users.by_role} /> : <div className="sk" style={{ height: 160 }} />}</div>
        </div>
      </div>

      <div className="grid g-main">
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-h">
            <div>
              <h3>{tr("Latest support queries")}</h3>
              <p>{tr("Newest messages from the contact page")}</p>
            </div>
            <Link className="btn btn-ghost btn-sm" href="/admin/support">
              {tr("Inbox")}
              <Icon name="right" size={14} className="nofill" />
            </Link>
          </div>
          {!d ? (
            <div className="card-b">
              <div className="sk" style={{ height: 120 }} />
            </div>
          ) : d.queries.latest.length === 0 ? (
            <EmptyState art="letter" title={tr("No support queries yet")} text={tr("When a farmer or visitor writes in, it lands here first.")} />
          ) : (
            <ul className="list">
              {d.queries.latest.map((q) => (
                <li key={q.id} className="row">
                  <Avatar name={q.name || tr("Visitor")} />
                  <Link className="adm-mi" href={`/admin/support?open=${q.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <b>{q.name || tr("Visitor")}</b>
                    <span className="small muted adm-preview" dir="auto">{q.message}</span>
                  </Link>
                  <span className={`chip ${q.status === "S" ? "chip-ok" : "chip-info"}`}>{q.status === "S" ? tr("Solved") : tr("Open")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>{tr("Server")}</h3>
              {/* <p>{d ? `Measured ${fmtWhen(d.generated_at).toLowerCase()}` : "Loading…"}</p> */}
              <p>{d ? tr("Measured {when}", { when: f.lang === "en" ? f.when(d.generated_at).toLowerCase() : f.when(d.generated_at) }) : tr("Loading…")}</p>
            </div>
            {d?.system && (
              <span className="synced">
                <span className="livedot" />
                {d.system.cpu < 85 && d.system.memory < 90 ? tr("Healthy") : tr("Busy")}
              </span>
            )}
          </div>
          <div className="card-b adm-sys">
            {!d ? (
              <div className="sk" style={{ height: 120 }} />
            ) : d.system ? (
              [
                [tr("CPU"), d.system.cpu, "var(--brand-600)"],
                [tr("Memory"), d.system.memory, "var(--s2)"],
                [tr("Disk"), d.system.disk, "var(--s4)"],
              ].map(([k, v, c]) => (
                <div key={k as string}>
                  <div className="adm-sys-row">
                    <span>{k}</span>
                    <b className="num">{pct(v as number)}</b>
                  </div>
                  <div className="bar-track" role="progressbar" aria-label={k as string} aria-valuenow={Math.round(v as number)} aria-valuemin={0} aria-valuemax={100}>
                    <div className="bar-fill" style={{ width: pct(v as number), background: c as string }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="muted">{tr("Server usage isn't available on this host.")}</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
