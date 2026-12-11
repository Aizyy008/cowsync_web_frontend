"use client";
import { Icon } from "@/components/public/Icon";
import { ExportMenu } from "@/components/console/ExportMenu";
import { type Col, DataTable, EmptyState, Pager, SearchBox, SkeletonRows } from "@/components/console/ui";
import { fmtWhen, qs, useApi, useUrlState } from "@/lib/console/hooks";
import { FarmErrorState } from "./bits";
import type { Page } from "@/lib/farm/api";

type Row = {
  id: number;
  at: string | null;
  module: string;
  action: string;
  outcome: "success" | "failed" | "denied";
  description: string;
  actor: string;
  resource_type: string;
  resource_id: string;
  ip: string;
  device: string;
};
type Facets = { modules: string[]; actions: string[] };

const OUTCOME: Record<Row["outcome"], { label: string; chip: string }> = {
  success: { label: "Done", chip: "chip-ok" },
  failed: { label: "Failed", chip: "chip-bad" },
  denied: { label: "Blocked", chip: "chip-warn" },
};
const MODULE: Record<string, string> = {
  auth: "Sign-in", account: "Account", farm: "Farms", livestock: "Cows", geofence: "Fences", device: "Collars",
  milk: "Milk", health: "Health", subscription: "Plan", export: "Downloads", support: "Support", system: "System",
};
const tidy = (s: string) => (s ? s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "");
const moduleLabel = (m: string) => MODULE[m] || tidy(m);
const fmtExact = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

export function ActivityPage() {
  const url = useUrlState();
  const q = url.get("q");
  const area = url.get("module");
  const outcome = url.get("outcome");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const { data, error, loading, reload } = useApi<Page<Row>>(qs("me/activity", { q, module: area, outcome, page }));
  const { data: facets } = useApi<Facets>("me/activity/facets");
  const filtered = !!(q || area || outcome);

  const cols: Col<Row>[] = [
    { key: "when", head: "When", className: "nowrap", cell: (r) => <span title={fmtExact(r.at)}>{fmtWhen(r.at)}</span> },
    { key: "what", head: "What happened", cell: (r) => <b style={{ color: "var(--ink)", fontWeight: 500 }}>{r.description || tidy(r.action)}</b> },
    { key: "area", head: "Area", cell: (r) => moduleLabel(r.module) },
    { key: "who", head: "By", cell: (r) => r.actor || "–" },
    { key: "device", head: "Device", cell: (r) => <span className="clip">{r.device || "–"}</span> },
    { key: "outcome", head: "Result", cell: (r) => <span className={`chip ${OUTCOME[r.outcome]?.chip || ""}`}>{OUTCOME[r.outcome]?.label || r.outcome}</span> },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Activity</h1>
          <p className="muted">What happened on your account, newest first</p>
        </div>
        <div className="actions">
          <ExportMenu path="me/export/activity/" params={{ q, module: area, outcome }} noun="activity" personal dateRange className="btn-secondary" />
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="toolbar frm-filters">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder="Search activity" label="Search activity" />
          <select className="select" aria-label="Area" value={area} onChange={(e) => url.set({ module: e.target.value })}>
            <option value="">Every area</option>
            {(facets?.modules ?? []).map((m) => (
              <option key={m} value={m}>
                {moduleLabel(m)}
              </option>
            ))}
          </select>
          <select className="select" aria-label="Result" value={outcome} onChange={(e) => url.set({ outcome: e.target.value })}>
            <option value="">Any result</option>
            <option value="success">Done</option>
            <option value="failed">Failed</option>
            <option value="denied">Blocked</option>
          </select>
          <span className="privacy">
            <Icon name="lock" size={13} />
            Only you and the CowSync team can see this
          </span>
        </div>
        {error && !data ? (
          <FarmErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          <EmptyState
            art="trail"
            title={filtered ? "Nothing matches" : "No activity yet"}
            text={filtered ? "Try another area or result, or clear the search." : "Sign-ins, changes to farms, cows, milk and fences, and downloads are listed here with the device and time."}
          />
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1 }} aria-busy={loading}>
            <DataTable label="Account activity" rows={data.results} title={(r) => r.description || tidy(r.action)} sub={(r) => `${moduleLabel(r.module)} · ${fmtWhen(r.at)}${r.device ? ` · ${r.device}` : ""}`} trail={(r) => r.outcome !== "success" ? <span className={`chip ${OUTCOME[r.outcome]?.chip}`}>{OUTCOME[r.outcome]?.label}</span> : null} cols={cols} />
            <Pager page={data.page} pages={data.pages} count={data.count} noun="entries" onPage={(p) => url.set({ page: p }, { resetPage: false })} />
          </div>
        )}
      </div>
    </>
  );
}
