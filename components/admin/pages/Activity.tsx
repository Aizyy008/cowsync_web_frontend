"use client";
import { useEffect } from "react";
import { Icon } from "@/components/public/Icon";
import type { Page } from "@/lib/admin/api";
// import { fmtWhen, qs, useApi, useUrlState } from "@/lib/admin/hooks";
import { qs, useApi, useUrlState } from "@/lib/admin/hooks";
import { activityText } from "@/lib/console/activityText";
import { tk } from "@/lib/i18n";
import { useFmt, useLang, useT } from "@/lib/i18n/client";
import { ExportMenu } from "../ExportMenu";
import { type Col, DataTable, Drawer, EmptyState, ErrorState, Pager, RoleChip, SearchBox, SkeletonRows } from "../ui";

type Row = {
  id: number;
  at: string | null;
  module: string;
  action: string;
  outcome: "success" | "failed" | "denied";
  description: string;
  actor: string;
  actor_role: string;
  actor_id: number | null;
  owner_id: number | null;
  resource_type: string;
  resource_id: string;
  ip: string;
  device: string;
};
type Detail = Row & { owner?: { id: number; name: string; username: string; role: string } };
type Facets = { modules: string[]; actions: string[]; roles: string[] };

const OUTCOME: Record<Row["outcome"], { label: string; chip: string }> = {
  success: { label: tk("Success"), chip: "chip-ok" },
  failed: { label: tk("Failed"), chip: "chip-bad" },
  denied: { label: tk("Denied"), chip: "chip-warn" },
};

/** Labels for the stored codes; unknown codes are shown tidied, never hidden. */
const MODULE: Record<string, string> = {
  auth: tk("Sign-in"), account: tk("Account"), farm: tk("Farms"), livestock: tk("Livestock"), geofence: tk("Geofences"), device: tk("Devices"),
  milk: tk("Milk"), health: tk("Health"), shop: tk("Shops"), product: tk("Products"), order: tk("Orders"), payment: tk("Payments"),
  review: tk("Reviews"), support: tk("Support"), subscription: tk("Subscriptions"), export: tk("Exports"), admin: tk("Admin actions"), system: tk("System"),
};
const tidy = (s: string) => (s ? s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "");
// const moduleLabel = (m: string) => MODULE[m] || tidy(m);
// const fmtExact = (iso: string | null) => {
//   if (!iso) return "–";
//   const d = new Date(iso);
//   return Number.isNaN(d.getTime()) ? "–" : d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
// };
const EXACT: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" };
// The server names who acted as a person, or as one of these two words (activity_views.actor_label).
const ACTORS: readonly string[] = [tk("System"), tk("Not recorded")];

/** The page's words for the stored codes and English descriptions, in the reader's language. */
function useWords() {
  const tr = useT();
  const lang = useLang();
  const f = useFmt();
  return {
    tr,
    f,
    moduleLabel: (m: string) => (MODULE[m] ? tr(MODULE[m]) : tidy(m)),
    outcomeLabel: (o: string) => (OUTCOME[o as Row["outcome"]] ? tr(OUTCOME[o as Row["outcome"]].label) : tidy(o)),
    said: (r: Row) => activityText(r.description, tr, lang) || tidy(r.action),
    actor: (a: string) => (ACTORS.includes(a) ? tr(a) : a),
    fmtExact: (iso: string | null) => f.dateTime(iso, EXACT) || "–",
  };
}

function Who({ r }: { r: Row }) {
  const { actor } = useWords();
  return (
    <span className="cellflex" style={{ gap: 8, flexWrap: "wrap" }}>
      <span>{actor(r.actor)}</span>
      {r.actor_role && <RoleChip role={r.actor_role} />}
    </span>
  );
}

function Details({ d }: { d: Detail }) {
  const { tr, moduleLabel, outcomeLabel, said, fmtExact } = useWords();
  return (
    <>
      <div className="adm-dhead">
        <span className={`chip ${OUTCOME[d.outcome]?.chip || ""}`}>{outcomeLabel(d.outcome)}</span>
        <div>
          <h2 style={{ fontSize: 18 }}>{said(d)}</h2>
          <p className="cellsub">{fmtExact(d.at)}</p>
        </div>
      </div>
      <dl className="kv">
        <dt>{tr("Area")}</dt>
        <dd>{moduleLabel(d.module)}</dd>
        <dt>{tr("Action")}</dt>
        <dd>
          <bdi>{tidy(d.action)}</bdi>
        </dd>
        <dt>{tr("Done by")}</dt>
        <dd>
          <Who r={d} />
        </dd>
        <dt>{tr("Account it concerns")}</dt>
        <dd>{d.owner ? `${d.owner.name} · @${d.owner.username}` : tr("None (platform-wide)")}</dd>
        <dt>{tr("Record")}</dt>
        <dd>
          <bdi>{d.resource_type ? `${tidy(d.resource_type)}${d.resource_id ? ` #${d.resource_id}` : ""}` : "–"}</bdi>
        </dd>
        <dt>{tr("Device")}</dt>
        <dd>{d.device ? <bdi>{d.device}</bdi> : tr("Not recorded")}</dd>
        <dt>{tr("IP address")}</dt>
        <dd>{d.ip ? <bdi>{d.ip}</bdi> : tr("Not recorded")}</dd>
      </dl>
      <div className="lockline">
        <Icon name="lock" size={14} />
        {tr("Records can't be edited or deleted. IP addresses are stored with the last part hidden.")}
      </div>
    </>
  );
}

export default function Activity() {
  const url = useUrlState();
  const { tr, f, moduleLabel, outcomeLabel, said, actor, fmtExact } = useWords();
  const fmtWhen = f.when;
  const q = url.get("q");
  const role = url.get("role");
  const area = url.get("module");
  const outcome = url.get("outcome");
  const from = url.get("from");
  const to = url.get("to");
  const sort = url.get("sort");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const filters = { q, role, module: area, outcome, from, to };
  const badRange = !!(from && to && from > to);
  const { data, error, loading, reload } = useApi<Page<Row>>(badRange ? null : qs("admin/activity/", { ...filters, sort, page }));
  const facets = useApi<Facets>("admin/activity/facets/");
  const openId = parseInt(url.get("open"), 10) || null;
  const detail = useApi<Detail>(openId ? `admin/activity/${openId}/` : null);
  const cur = detail.data && detail.data.id === openId ? detail.data : null;
  const filtered = Object.values(filters).some(Boolean);

  useEffect(() => {
    if (error?.status === 404 && page > 1) url.set({ page: null });
  }, [error, page, url]);

  const open = (r: Row) => url.set({ open: r.id }, { resetPage: false });
  const cols: Col<Row>[] = [
    { key: "at", head: tr("When"), width: "150px", cell: (r) => <span title={fmtExact(r.at)}>{fmtWhen(r.at)}</span> },
    {
      key: "what",
      head: tr("What happened"),
      cell: (r) => (
        <button type="button" className="adm-cellbtn" onClick={() => open(r)} aria-label={tr("Open: {what}", { what: said(r) })}>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, textAlign: "start" }}>
            <b>{said(r)}</b>
            <span className="cellsub">{moduleLabel(r.module)}</span>
          </span>
        </button>
      ),
    },
    { key: "who", head: tr("By"), cell: (r) => <Who r={r} /> },
    { key: "outcome", head: tr("Outcome"), width: "110px", cell: (r) => <span className={`chip ${OUTCOME[r.outcome]?.chip || ""}`}>{outcomeLabel(r.outcome)}</span> },
    { key: "device", head: tr("Device"), className: "adm-hide-md", cell: (r) => <span className="cellsub">{r.device || "–"}</span> },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Activity log")}</h1>
          <p>{tr("Sign-ins and changes across every role.")}</p>
        </div>
        <div className="actions">
          <ExportMenu path="admin/export/activity/" params={{ ...filters, sort }} noun={tk("activity log")} personal />
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="toolbar adm-acttools">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder={tr("Search description or person")} label={tr("Search activity")} />
          <select className="select" aria-label={tr("Role")} value={role} onChange={(e) => url.set({ role: e.target.value })}>
            <option value="">{tr("Any role")}</option>
            {["Admin", "Farmer", "Shop Owner", "Customer"].map((r) => (
              <option key={r} value={r}>
                {tr(r === "Shop Owner" ? "Shop owner" : r)}
              </option>
            ))}
            <option value="system">{tr("System or not signed in")}</option>
          </select>
          <select className="select" aria-label={tr("Area")} value={area} onChange={(e) => url.set({ module: e.target.value })}>
            <option value="">{tr("Any area")}</option>
            {(facets.data?.modules || []).map((m) => (
              <option key={m} value={m}>
                {moduleLabel(m)}
              </option>
            ))}
          </select>
          <select className="select" aria-label={tr("Outcome")} value={outcome} onChange={(e) => url.set({ outcome: e.target.value })}>
            <option value="">{tr("Any outcome")}</option>
            <option value="success">{tr("Success")}</option>
            <option value="failed">{tr("Failed")}</option>
            <option value="denied">{tr("Denied")}</option>
          </select>
          <label className="adm-datef">
            <span>{tr("From")}</span>
            <input type="date" value={from} max={to || undefined} onChange={(e) => url.set({ from: e.target.value })} aria-invalid={badRange} />
          </label>
          <label className="adm-datef">
            <span>{tr("To")}</span>
            <input type="date" value={to} min={from || undefined} onChange={(e) => url.set({ to: e.target.value })} aria-invalid={badRange} />
          </label>
          <select className="select" aria-label={tr("Sort")} value={sort} onChange={(e) => url.set({ sort: e.target.value })}>
            <option value="">{tr("Newest first")}</option>
            <option value="time">{tr("Oldest first")}</option>
          </select>
        </div>
        {badRange ? (
          <p className="adm-xerr" role="alert" style={{ padding: "16px 20px" }}>
            {tr("The start date is after the end date.")}
          </p>
        ) : error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          filtered ? (
            <EmptyState art="search" title={tr("No matching activity")} text={tr("Try other words, or clear the filters.")} action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, role: null, module: null, outcome: null, from: null, to: null })}>{tr("Clear filters")}</button>} />
          ) : (
            <EmptyState art="audit" title={tr("Nothing recorded yet")} text={tr("Sign-ins and changes from the web console and the apps appear here as they happen.")} />
          )
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
            <DataTable
              label={tr("Activity")}
              rows={data.results}
              cols={cols}
              onOpen={open}
              title={said}
              sub={(r) => [r.actor ? actor(r.actor) : tr("System"), r.at ? fmtWhen(r.at) : null].filter(Boolean).join(" · ")}
              trail={(r) => <span className={`chip ${OUTCOME[r.outcome]?.chip || ""}`}>{outcomeLabel(r.outcome)}</span>}
            />
            <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("records")} onPage={(p) => url.set({ page: p })} />
          </div>
        )}
      </div>
      <Drawer open={openId !== null} onClose={() => url.set({ open: null }, { resetPage: false })} label={cur ? said(cur) || tr("Activity record") : tr("Activity record")}>
        {detail.error && !cur ? <ErrorState error={detail.error} onRetry={detail.reload} /> : !cur ? <SkeletonRows rows={5} cols={2} /> : <Details d={cur} />}
      </Drawer>
    </>
  );
}
