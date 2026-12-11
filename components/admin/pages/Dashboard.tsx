"use client";
import Link from "next/link";
import { Icon } from "@/components/public/Icon";
import type { Dashboard as D } from "@/lib/admin/api";
import { fmtNum, fmtRs, fmtWhen, useApi } from "@/lib/admin/hooks";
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
  const { data: d, error, reload } = useApi<D>("admin/dashboard/");
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  if (error && !d)
    return (
      <>
        <div className="pagehead">
          <div>
            <h1>Platform overview</h1>
          </div>
        </div>
        <div className="card">
          <ErrorState error={error} onRetry={reload} />
        </div>
      </>
    );

  const attention: string[] = [];
  if (d?.queries.open) attention.push(`${d.queries.open} support ${d.queries.open === 1 ? "query is" : "queries are"} waiting for a reply`);
  if (d?.users.blocked) attention.push(`${d.users.blocked} blocked ${d.users.blocked === 1 ? "account" : "accounts"} to review`);

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Platform overview</h1>
          <p>
            {today} · welcome back, {me.first_name || me.username}
          </p>
        </div>
        <div className="actions">
          <Link className="btn btn-secondary" href="/admin/reports">
            <Icon name="download" size={16} />
            Export
          </Link>
          <Link className="btn btn-primary" href="/admin/users">
            <Icon name="users" size={16} />
            Manage users
          </Link>
        </div>
      </div>

      {d && attention.length > 0 && (
        <div className="alert alert-warn" style={{ alignItems: "center" }}>
          <Icon name="alert" size={18} />
          <div style={{ flex: 1 }}>
            <b>
              {attention.length} {attention.length === 1 ? "thing needs" : "things need"} attention
            </b>
            <p>{attention.join(" · ")}</p>
          </div>
          {d.queries.open > 0 ? (
            <Link className="btn btn-secondary btn-sm" href="/admin/support">
              Open queries
            </Link>
          ) : (
            <Link className="btn btn-secondary btn-sm" href="/admin/users?tab=blocked">
              Review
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
              label="Users"
              value={fmtNum(d.users.total)}
              sub={
                <span className={d.users.today ? "trend up" : ""}>
                  {d.users.today ? <Icon name="trend" size={14} className="nofill" /> : null}+{fmtNum(d.users.today)} today · +{fmtNum(d.users.this_month)} this month
                </span>
              }
            />
            <Stat icon="farm" tone="tone-herd" label="Farms" value={fmtNum(d.farms)} sub={`${fmtNum(d.cows)} cows recorded`} />
            <Stat icon="store" tone="tone-land" label="Shops" value={fmtNum(d.shops)} sub={`${fmtNum(d.shops_open)} open now`} />
            <Stat icon="layers" tone="tone-ins" label="Active subscriptions" value={fmtNum(d.subscriptions.active)} sub={`${fmtNum(d.devices_sold)} collars sold · ${fmtRs(d.revenue)}`} />
          </>
        )}
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>New users</h3>
              <p>Sign-ups per month · hover for values</p>
            </div>
            <Link className="btn btn-ghost btn-sm" href="/admin/reports">
              Report
              <Icon name="right" size={14} className="nofill" />
            </Link>
          </div>
          <div className="card-b">{d ? <LineChart series={[{ name: "New users", color: "var(--s2)", data: d.signups }]} unit="new users" label="New users per month, last 6 months" /> : <div className="sk" style={{ height: 200 }} />}</div>
        </div>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Users by role</h3>
              <p>{d ? `${fmtNum(d.users.total)} accounts` : "Loading…"}</p>
            </div>
          </div>
          <div className="card-b">{d ? <RoleSplit byRole={d.users.by_role} /> : <div className="sk" style={{ height: 160 }} />}</div>
        </div>
      </div>

      <div className="grid g-main">
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-h">
            <div>
              <h3>Latest support queries</h3>
              <p>Newest messages from the contact page</p>
            </div>
            <Link className="btn btn-ghost btn-sm" href="/admin/support">
              Inbox
              <Icon name="right" size={14} className="nofill" />
            </Link>
          </div>
          {!d ? (
            <div className="card-b">
              <div className="sk" style={{ height: 120 }} />
            </div>
          ) : d.queries.latest.length === 0 ? (
            <EmptyState art="letter" title="No support queries yet" text="When a farmer or visitor writes in, it lands here first." />
          ) : (
            <ul className="list">
              {d.queries.latest.map((q) => (
                <li key={q.id} className="row">
                  <Avatar name={q.name || "Visitor"} />
                  <Link className="adm-mi" href={`/admin/support?open=${q.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <b>{q.name || "Visitor"}</b>
                    <span className="small muted">{q.message}</span>
                  </Link>
                  <span className={`chip ${q.status === "S" ? "chip-ok" : "chip-info"}`}>{q.status === "S" ? "Solved" : "Open"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Server</h3>
              <p>{d ? `Measured ${fmtWhen(d.generated_at).toLowerCase()}` : "Loading…"}</p>
            </div>
            {d?.system && (
              <span className="synced">
                <span className="livedot" />
                {d.system.cpu < 85 && d.system.memory < 90 ? "Healthy" : "Busy"}
              </span>
            )}
          </div>
          <div className="card-b adm-sys">
            {!d ? (
              <div className="sk" style={{ height: 120 }} />
            ) : d.system ? (
              [
                ["CPU", d.system.cpu, "var(--brand-600)"],
                ["Memory", d.system.memory, "var(--s2)"],
                ["Disk", d.system.disk, "var(--s4)"],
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
              <p className="muted">Server usage isn&apos;t available on this host.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
