"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { type Col, DataTable, Drawer, EmptyState, Pager, SearchBox, SkeletonRows, Btn } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { useFarm } from "./FarmShell";
import { FarmErrorState } from "./bits";
import { api, ConsoleError, type Page } from "@/lib/farm/api";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";

type Finding = {
  id: number;
  cow: { id: number; tag: string; label: string; breed: string };
  code: string;
  disease: string;
  severity: "L" | "M" | "H";
  severity_text: string;
  status: "open" | "resolved";
  source: "collar" | "photo" | "manual" | null;
  source_text: string;
  confidence: number | null;
  detected_at: string | null;
  resolved_at: string | null;
  description?: string;
  symptoms?: string;
};
type Summary = { open: number; open_high: number; open_moderate: number; resolved_this_month: number; median_days_to_resolve: number | null; photo: number; collar: number; all: number; photo_checks: boolean };

const SEV_CHIP: Record<Finding["severity"], string> = { H: "chip-bad", M: "chip-warn", L: "chip-ok" };
const SOURCES = [
  { v: "", label: tk("All"), key: "all" as const },
  { v: "collar", label: tk("Collar rule"), key: "collar" as const },
  { v: "photo", label: tk("Photo AI"), key: "photo" as const },
  { v: "manual", label: tk("Entered by hand"), key: null },
];

function Sev({ f }: { f: Finding }) {
  const tr = useT();
  return <span className={`chip ${SEV_CHIP[f.severity] || ""}`}>{tr(f.severity_text || "Unknown")}</span>;
}

function FindingDrawer({ id, onClose, onChanged }: { id: number | null; onClose: () => void; onChanged: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const { data, setData, error, reload } = useApi<Finding>(id ? `farm/findings/${id}` : null);
  const [busy, setBusy] = useState(false);
  const f = data && data.id === id ? data : null;
  const toggle = async () => {
    if (!f) return;
    setBusy(true);
    try {
      const next = await api<Finding>(`farm/findings/${f.id}`, { method: "PATCH", body: { status: f.status === "open" ? "resolved" : "open" } });
      setData({ ...f, ...next });
      toast.success(next.status === "resolved" ? tr("Marked resolved") : tr("Reopened"));
      onChanged();
    } catch (e) {
      toast.error(tr(e instanceof ConsoleError ? e.message : "Couldn't update it."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Drawer
      open={id !== null}
      onClose={onClose}
      label={f ? `${tr(f.disease)}${fm.lang === "ur" ? "،" : ","} ${f.cow.label}` : tr("Finding")}
      footer={
        f && (
          <>
            <Link className="btn btn-secondary" href={`/farm/prevention?disease=${encodeURIComponent(f.code)}&severity=${f.severity}`}>
              <Icon name="pill" size={15} />
              {tr("Prevention")}
            </Link>
            <Btn className={f.status === "open" ? "btn-primary" : "btn-secondary"} busy={busy} onClick={toggle}>
              {f.status === "open" ? tr("Mark resolved") : tr("Reopen")}
            </Btn>
          </>
        )
      }
    >
      {error && !data ? (
        <FarmErrorState error={error} onRetry={reload} />
      ) : !f ? (
        <SkeletonRows rows={5} cols={2} />
      ) : (
        <>
          <div className="adm-dhead">
            <span className={`adm-thumb none ${f.severity === "H" ? "tone-alert" : "tone-health"}`} aria-hidden="true">
              <Icon name="steth" size={18} />
            </span>
            <div style={{ minWidth: 0 }}>
              <h2>{tr(f.disease)}</h2>
              <div className="chips">
                <Sev f={f} />
                <span className={`chip ${f.status === "open" ? "tone-alert" : "chip-ok"}`}>{f.status === "open" ? tr("Open") : tr("Resolved")}</span>
              </div>
            </div>
          </div>
          <dl className="frm-kv">
            <div>
              <dt>{tr("Cow")}</dt>
              <dd>
                <Link className="frm-link" href={`/farm/cows?open=${f.cow.id}`}>
                  {f.cow.label}
                </Link>
              </dd>
            </div>
            <div>
              <dt>{tr("Found by")}</dt>
              <dd>{tr(f.source_text)}</dd>
            </div>
            {f.confidence != null && (
              <div>
                <dt>{tr("Model confidence")}</dt>
                <dd>{Math.round(f.confidence * (f.confidence <= 1 ? 100 : 1))}%</dd>
              </div>
            )}
            <div>
              <dt>{tr("Detected")}</dt>
              <dd>{fm.when(f.detected_at)}</dd>
            </div>
            {f.resolved_at && (
              <div>
                <dt>{tr("Resolved")}</dt>
                <dd>{fm.date(f.resolved_at)}</dd>
              </div>
            )}
          </dl>
          {f.description && (
            <section className="adm-sec">
              <h4>{tr("About")}</h4>
              <p>{f.description}</p>
            </section>
          )}
          {f.symptoms && (
            <section className="adm-sec">
              <h4>{tr("Signs to look for")}</h4>
              <p dir="auto">{f.symptoms}</p>
            </section>
          )}
          <div className="alert alert-warn">
            <Icon name="alert" size={16} />
            <span>{tr("A rule-based or AI finding, not a diagnosis. Confirm with a veterinarian before treating.")}</span>
          </div>
        </>
      )}
    </Drawer>
  );
}

export function DiseasePage() {
  const tr = useT();
  const fm = useFmt();
  const fmtWhen = fm.when;
  const { scope, refresh } = useFarm();
  const url = useUrlState();
  const source = url.get("source");
  const status = url.get("status", "open");
  const severity = url.get("severity");
  const q = url.get("q");
  const page = Math.max(1, Number(url.get("page", "1")) || 1);
  const open = Number(url.get("open")) || null;
  const { data, error, loading, reload } = useApi<Page<Finding>>(qs("farm/findings", { source, status: status === "all" ? null : status, severity, q, farm: scope, page }));
  const { data: sum, reload: reloadSum } = useApi<Summary>("farm/findings/summary");
  const filtered = !!(source || severity || q || status !== "open");

  const cols: Col<Finding>[] = [
    { key: "cow", head: tr("Cow"), cell: (f) => <b style={{ fontWeight: 600 }}>{f.cow.label}</b> },
    { key: "disease", head: tr("Finding"), cell: (f) => tr(f.disease) },
    { key: "sev", head: tr("Severity"), cell: (f) => <Sev f={f} /> },
    { key: "src", head: tr("Found by"), cell: (f) => tr(f.source_text) },
    { key: "when", head: tr("Detected"), className: "nowrap", cell: (f) => fmtWhen(f.detected_at) },
    { key: "status", head: tr("Status"), cell: (f) => <span className={`chip ${f.status === "open" ? "tone-alert" : "chip-ok"}`}>{f.status === "open" ? tr("Open") : tr("Resolved")}</span> },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Disease records")}</h1>
          <p className="muted">{tr("Findings from collars, photo checks and your own records")}</p>
        </div>
      </div>

      <div className="grid g4">
        {!sum
          ? [0, 1, 2, 3].map((k) => <div key={k} className="card sk adm-statsk" />)
          : (
              [
                [tr("Open"), sum.open, "steth", "tone-health", tr("Findings still being followed up")],
                [tr("Urgent"), sum.open_high, "alert", "tone-alert", sum.open_high ? tr("High severity, call your vet") : tr("No high-severity finding")],
                [tr("Resolved this month"), sum.resolved_this_month, "check", "tone-brand", tr("Closed since the 1st")],
                [tr("Days to resolve"), sum.median_days_to_resolve ?? "–", "clock", "tone-neutral", tr("Typical, from detection to resolved")],
              ] as const
            ).map(([k, v, icon, tone, hint]) => (
              <div key={k} className="card stat">
                <span className="k">
                  <span className={`ib ${tone}`}>
                    <Icon name={icon} size={16} />
                  </span>
                  {k}
                </span>
                <span className="v">{v}</span>
                <span className="small muted">{hint}</span>
              </div>
            ))}
      </div>

      <div className="frm-tabs" role="group" aria-label={tr("Found by")} style={{ margin: "14px 0 12px" }}>
        {SOURCES.map((s) => (
          <button key={s.v} type="button" className={`chipbtn${source === s.v ? " on" : ""}`} aria-pressed={source === s.v} onClick={() => url.set({ source: s.v || null })}>
            {tr(s.label)}
            {sum && s.key ? <span className="frm-num"> {sum[s.key]}</span> : null}
          </button>
        ))}
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="toolbar frm-filters">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder={tr("Cow tag or name")} label={tr("Search findings")} />
          <select className="select" aria-label={tr("Status")} value={status} onChange={(e) => url.set({ status: e.target.value === "open" ? null : e.target.value })}>
            <option value="open">{tr("Open")}</option>
            <option value="resolved">{tr("Resolved")}</option>
            <option value="all">{tr("Open and resolved")}</option>
          </select>
          <select className="select" aria-label={tr("Severity")} value={severity} onChange={(e) => url.set({ severity: e.target.value })}>
            <option value="">{tr("Any severity")}</option>
            <option value="H">{tr("High")}</option>
            <option value="M">{tr("Moderate")}</option>
            <option value="L">{tr("Low")}</option>
          </select>
        </div>
        {error && !data ? (
          <FarmErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          <EmptyState
            art="cells"
            title={filtered ? tr("Nothing matches") : tr("No open findings")}
            text={filtered ? tr("Try another status or severity, or clear the search.") : tr("When a collar rule or a photo check flags a possible disease, it is listed here so you can follow it up with your vet.")}
          />
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1 }} aria-busy={loading}>
            <DataTable
              label={tr("Disease findings")}
              rows={data.results}
              onOpen={(f) => url.set({ open: f.id }, { resetPage: false })}
              title={(f) => [f.cow.label || f.cow.tag, f.disease && tr(f.disease)].filter(Boolean).join(": ") || tr("Finding")}
              sub={(f) => [f.source_text && tr(f.source_text), f.detected_at ? fmtWhen(f.detected_at) : null].filter(Boolean).join(" · ")}
              trail={(f) => <Sev f={f} />}
              cols={cols}
            />
            <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("findings")} onPage={(p) => url.set({ page: p }, { resetPage: false })} />
          </div>
        )}
      </div>
      <FindingDrawer
        id={open}
        onClose={() => url.set({ open: null }, { resetPage: false })}
        onChanged={() => {
          reload();
          reloadSum();
          refresh();
        }}
      />
    </>
  );
}
