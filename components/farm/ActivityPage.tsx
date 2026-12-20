"use client";
import { Icon } from "@/components/public/Icon";
import { ExportMenu } from "@/components/console/ExportMenu";
import { type Col, DataTable, EmptyState, Pager, SearchBox, SkeletonRows } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { FarmErrorState } from "./bits";
import type { Page } from "@/lib/farm/api";
import { tk } from "@/lib/i18n";
import { useFmt, useLang, useT } from "@/lib/i18n/client";
import { activityText } from "@/lib/farm/activityText";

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
  success: { label: tk("Done"), chip: "chip-ok" },
  failed: { label: tk("Failed"), chip: "chip-bad" },
  denied: { label: tk("Blocked"), chip: "chip-warn" },
};
const MODULE: Record<string, string> = {
  auth: tk("Sign-in"), account: tk("Account"), farm: tk("Farms"), livestock: tk("Cows"), geofence: tk("Fences"), device: tk("Collars"),
  milk: tk("Milk"), health: tk("Health"), subscription: tk("Plan"), export: tk("Downloads"), support: tk("Support"), system: tk("System"),
};
// The server names who acted as a person, or as one of these two words (activity_views.actor_label).
const ACTORS: readonly string[] = [tk("System"), tk("Not recorded")];
const tidy = (s: string) => (s ? s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "");
// const moduleLabel = (m: string) => MODULE[m] || tidy(m); // now area_() inside the page, translated
// const fmtExact = (iso: string | null) => {
//   if (!iso) return "";
//   const d = new Date(iso);
//   return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
// };
const EXACT: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" };

export function ActivityPage() {
  const tr = useT();
  const lang = useLang();
  const f = useFmt();
  const said = (r: Row) => activityText(r.description, tr, lang) || tidy(r.action);
  const fmtExact = (iso: string | null) => f.dateTime(iso, EXACT);
  const fmtWhen = f.when;
  const area_ = (m: string) => (MODULE[m] ? tr(MODULE[m]) : tidy(m));
  const url = useUrlState();
  const q = url.get("q");
  const area = url.get("module");
  const outcome = url.get("outcome");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const { data, error, loading, reload } = useApi<Page<Row>>(qs("me/activity", { q, module: area, outcome, page }));
  const { data: facets } = useApi<Facets>("me/activity/facets");
  const filtered = !!(q || area || outcome);

  const cols: Col<Row>[] = [
    { key: "when", head: tr("When"), className: "nowrap", cell: (r) => <span title={fmtExact(r.at)}>{fmtWhen(r.at)}</span> },
    { key: "what", head: tr("What happened"), cell: (r) => <b style={{ color: "var(--ink)", fontWeight: 500 }}>{said(r)}</b> },
    { key: "area", head: tr("Area"), cell: (r) => area_(r.module) },
    { key: "who", head: tr("By"), cell: (r) => (ACTORS.includes(r.actor) ? tr(r.actor) : r.actor || "–") },
    { key: "device", head: tr("Device"), cell: (r) => <span className="clip">{r.device || "–"}</span> },
    { key: "outcome", head: tr("Result"), cell: (r) => <span className={`chip ${OUTCOME[r.outcome]?.chip || ""}`}>{OUTCOME[r.outcome] ? tr(OUTCOME[r.outcome].label) : r.outcome}</span> },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Activity")}</h1>
          <p className="muted">{tr("What happened on your account, newest first")}</p>
        </div>
        <div className="actions">
          <ExportMenu path="me/export/activity/" params={{ q, module: area, outcome }} noun={tr("activity")} personal dateRange className="btn-secondary" />
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="toolbar frm-filters">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder={tr("Search activity")} label={tr("Search activity")} />
          <select className="select" aria-label={tr("Area")} value={area} onChange={(e) => url.set({ module: e.target.value })}>
            <option value="">{tr("Every area")}</option>
            {(facets?.modules ?? []).map((m) => (
              <option key={m} value={m}>
                {area_(m)}
              </option>
            ))}
          </select>
          <select className="select" aria-label={tr("Result")} value={outcome} onChange={(e) => url.set({ outcome: e.target.value })}>
            <option value="">{tr("Any result")}</option>
            <option value="success">{tr("Done")}</option>
            <option value="failed">{tr("Failed")}</option>
            <option value="denied">{tr("Blocked")}</option>
          </select>
          <span className="privacy">
            <Icon name="lock" size={13} />
            {tr("Only you and the CowSync team can see this")}
          </span>
        </div>
        {error && !data ? (
          <FarmErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          <EmptyState
            art="trail"
            title={filtered ? tr("Nothing matches") : tr("No activity yet")}
            text={filtered ? tr("Try another area or result, or clear the search.") : tr("Sign-ins, changes to farms, cows, milk and fences, and downloads are listed here with the device and time.")}
          />
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1 }} aria-busy={loading}>
            <DataTable label={tr("Account activity")} rows={data.results} title={said} sub={(r) => `${area_(r.module)} · ${fmtWhen(r.at)}${r.device ? ` · ${r.device}` : ""}`} trail={(r) => r.outcome !== "success" ? <span className={`chip ${OUTCOME[r.outcome]?.chip}`}>{OUTCOME[r.outcome] ? tr(OUTCOME[r.outcome].label) : r.outcome}</span> : null} cols={cols} />
            <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("entries")} onPage={(p) => url.set({ page: p }, { resetPage: false })} />
          </div>
        )}
      </div>
    </>
  );
}
