"use client";
import { useEffect } from "react";
import { Icon } from "@/components/public/Icon";
import type { Page } from "@/lib/admin/api";
import { fmtWhen, qs, useApi, useUrlState } from "@/lib/admin/hooks";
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
  success: { label: "Success", chip: "chip-ok" },
  failed: { label: "Failed", chip: "chip-bad" },
  denied: { label: "Denied", chip: "chip-warn" },
};

/** Labels for the stored codes; unknown codes are shown tidied, never hidden. */
const MODULE: Record<string, string> = {
  auth: "Sign-in", account: "Account", farm: "Farms", livestock: "Livestock", geofence: "Geofences", device: "Devices",
  milk: "Milk", health: "Health", shop: "Shops", product: "Products", order: "Orders", payment: "Payments",
  review: "Reviews", support: "Support", subscription: "Subscriptions", export: "Exports", admin: "Admin actions", system: "System",
};
const tidy = (s: string) => (s ? s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "");
const moduleLabel = (m: string) => MODULE[m] || tidy(m);
const fmtExact = (iso: string | null) => {
  if (!iso) return "–";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "–" : d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

function Who({ r }: { r: Row }) {
  return (
    <span className="cellflex" style={{ gap: 8, flexWrap: "wrap" }}>
      <span>{r.actor}</span>
      {r.actor_role && <RoleChip role={r.actor_role} />}
    </span>
  );
}

function Details({ d }: { d: Detail }) {
  return (
    <>
      <div className="adm-dhead">
        <span className={`chip ${OUTCOME[d.outcome]?.chip || ""}`}>{OUTCOME[d.outcome]?.label || tidy(d.outcome)}</span>
        <div>
          <h2 style={{ fontSize: 18 }}>{d.description || tidy(d.action)}</h2>
          <p className="cellsub">{fmtExact(d.at)}</p>
        </div>
      </div>
      <dl className="kv">
        <dt>Area</dt>
        <dd>{moduleLabel(d.module)}</dd>
        <dt>Action</dt>
        <dd>{tidy(d.action)}</dd>
        <dt>Done by</dt>
        <dd>
          <Who r={d} />
        </dd>
        <dt>Account it concerns</dt>
        <dd>{d.owner ? `${d.owner.name} · @${d.owner.username}` : "None (platform-wide)"}</dd>
        <dt>Record</dt>
        <dd>{d.resource_type ? `${tidy(d.resource_type)}${d.resource_id ? ` #${d.resource_id}` : ""}` : "–"}</dd>
        <dt>Device</dt>
        <dd>{d.device || "Not recorded"}</dd>
        <dt>IP address</dt>
        <dd>{d.ip || "Not recorded"}</dd>
      </dl>
      <div className="lockline">
        <Icon name="lock" size={14} />
        Records can&apos;t be edited or deleted. IP addresses are stored with the last part hidden.
      </div>
    </>
  );
}

export default function Activity() {
  const url = useUrlState();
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
    { key: "at", head: "When", width: "150px", cell: (r) => <span title={fmtExact(r.at)}>{fmtWhen(r.at)}</span> },
    {
      key: "what",
      head: "What happened",
      cell: (r) => (
        <button type="button" className="adm-cellbtn" onClick={() => open(r)} aria-label={`Open: ${r.description || tidy(r.action)}`}>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, textAlign: "left" }}>
            <b>{r.description || tidy(r.action)}</b>
            <span className="cellsub">{moduleLabel(r.module)}</span>
          </span>
        </button>
      ),
    },
    { key: "who", head: "By", cell: (r) => <Who r={r} /> },
    { key: "outcome", head: "Outcome", width: "110px", cell: (r) => <span className={`chip ${OUTCOME[r.outcome]?.chip || ""}`}>{OUTCOME[r.outcome]?.label || tidy(r.outcome)}</span> },
    { key: "device", head: "Device", className: "adm-hide-md", cell: (r) => <span className="cellsub">{r.device || "–"}</span> },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Activity log</h1>
          <p>Sign-ins and changes across every role.</p>
        </div>
        <div className="actions">
          <ExportMenu path="admin/export/activity/" params={{ ...filters, sort }} noun="activity log" personal />
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="toolbar adm-acttools">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder="Search description or person" label="Search activity" />
          <select className="select" aria-label="Role" value={role} onChange={(e) => url.set({ role: e.target.value })}>
            <option value="">Any role</option>
            {["Admin", "Farmer", "Shop Owner", "Customer"].map((r) => (
              <option key={r} value={r}>
                {r === "Shop Owner" ? "Shop owner" : r}
              </option>
            ))}
            <option value="system">System or not signed in</option>
          </select>
          <select className="select" aria-label="Area" value={area} onChange={(e) => url.set({ module: e.target.value })}>
            <option value="">Any area</option>
            {(facets.data?.modules || []).map((m) => (
              <option key={m} value={m}>
                {moduleLabel(m)}
              </option>
            ))}
          </select>
          <select className="select" aria-label="Outcome" value={outcome} onChange={(e) => url.set({ outcome: e.target.value })}>
            <option value="">Any outcome</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="denied">Denied</option>
          </select>
          <label className="adm-datef">
            <span>From</span>
            <input type="date" value={from} max={to || undefined} onChange={(e) => url.set({ from: e.target.value })} aria-invalid={badRange} />
          </label>
          <label className="adm-datef">
            <span>To</span>
            <input type="date" value={to} min={from || undefined} onChange={(e) => url.set({ to: e.target.value })} aria-invalid={badRange} />
          </label>
          <select className="select" aria-label="Sort" value={sort} onChange={(e) => url.set({ sort: e.target.value })}>
            <option value="">Newest first</option>
            <option value="time">Oldest first</option>
          </select>
        </div>
        {badRange ? (
          <p className="adm-xerr" role="alert" style={{ padding: "16px 20px" }}>
            The start date is after the end date.
          </p>
        ) : error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          filtered ? (
            <EmptyState art="search" title="No matching activity" text="Try other words, or clear the filters." action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, role: null, module: null, outcome: null, from: null, to: null })}>Clear filters</button>} />
          ) : (
            <EmptyState art="audit" title="Nothing recorded yet" text="Sign-ins and changes from the web console and the apps appear here as they happen." />
          )
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
            <DataTable
              label="Activity"
              rows={data.results}
              cols={cols}
              onOpen={open}
              title={(r) => r.description || tidy(r.action)}
              sub={(r) => [r.actor || "System", r.at ? fmtWhen(r.at) : null].filter(Boolean).join(" · ")}
              trail={(r) => <span className={`chip ${OUTCOME[r.outcome]?.chip || ""}`}>{OUTCOME[r.outcome]?.label || tidy(r.outcome)}</span>}
            />
            <Pager page={data.page} pages={data.pages} count={data.count} noun="records" onPage={(p) => url.set({ page: p })} />
          </div>
        )}
      </div>
      <Drawer open={openId !== null} onClose={() => url.set({ open: null }, { resetPage: false })} label={cur ? cur.description || "Activity record" : "Activity record"}>
        {detail.error && !cur ? <ErrorState error={detail.error} onRetry={detail.reload} /> : !cur ? <SkeletonRows rows={5} cols={2} /> : <Details d={cur} />}
      </Drawer>
    </>
  );
}
