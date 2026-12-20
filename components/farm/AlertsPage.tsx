"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { EmptyState, Pager, SkeletonRows } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { useFarm } from "./FarmShell";
import { FarmErrorState } from "./bits";
import { ALERT_ICON, ALERT_TONE, alertHref, api, ConsoleError, type Alert, type AlertPage } from "@/lib/farm/api";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";

const TABS = [
  { v: "open", label: tk("Open") },
  { v: "unread", label: tk("Unread") },
  { v: "all", label: tk("All, with resolved") },
] as const;

const KIND_TEXT: Record<Alert["kind"], string> = {
  fence: tk("Fence"),
  vitals: tk("Vitals"),
  offline: tk("Collar"),
  disease: tk("Disease"),
  milk: tk("Milk"),
};

export function AlertsPage() {
  const tr = useT();
  const f = useFmt();
  const { reloadAlerts } = useFarm();
  const { get, set } = useUrlState();
  const state = get("state", "open");
  const page = Number(get("page", "1")) || 1;
  const { data, setData, error, reload } = useApi<AlertPage>(qs("farm/alerts", { state, page, page_size: 20 }));
  const [busy, setBusy] = useState<number | "all" | null>(null);

  // Same 30-second rhythm as the bell; a 304 when nothing changed.
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && reload(), 30000);
    return () => clearInterval(t);
  }, [reload]);

  const markRead = async (a: Alert) => {
    setBusy(a.id);
    try {
      const upd = await api<Alert>(`farm/alerts/${a.id}/read`, { method: "POST" });
      setData((d) => (d ? { ...d, unread: Math.max(0, d.unread - 1), results: state === "unread" ? d.results.filter((x) => x.id !== a.id) : d.results.map((x) => (x.id === a.id ? upd : x)) } : d));
      reloadAlerts();
    } catch (e) {
      toast.error(tr(e instanceof ConsoleError ? e.message : "Couldn't mark it read."));
    } finally {
      setBusy(null);
    }
  };
  const markAll = async () => {
    setBusy("all");
    try {
      await api("farm/alerts/read-all", { method: "POST" });
      reload();
      reloadAlerts();
    } catch (e) {
      toast.error(tr(e instanceof ConsoleError ? e.message : "Couldn't mark them read."));
    } finally {
      setBusy(null);
    }
  };

  const rows = data?.results ?? [];
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Alerts")}</h1>
          <p className="muted">{data ? (data.unread ? f.plural(data.unread, "unread alert") : tr("You're up to date")) : tr("Rule-based checks on your herd")}</p>
        </div>
        <div className="actions">
          <Link className="btn btn-secondary" href="/farm/settings?tab=alerts">
            <Icon name="settings" size={16} />
            {tr("Alert settings")}
          </Link>
          {!!data?.unread && (
            <button type="button" className="btn btn-primary" onClick={markAll} disabled={busy === "all"}>
              <Icon name="check" size={16} />
              {tr("Mark all read")}
            </button>
          )}
        </div>
      </div>

      <div className="frm-tabs" role="group" aria-label={tr("Show")} style={{ marginBottom: 12 }}>
        {TABS.map((t) => (
          <button key={t.v} type="button" className={`chipbtn${state === t.v ? " on" : ""}`} aria-pressed={state === t.v} onClick={() => set({ state: t.v === "open" ? null : t.v })}>
            {tr(t.label)}
          </button>
        ))}
      </div>

      <div className="card">
        {error && !data ? (
          <FarmErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows rows={5} cols={3} />
        ) : rows.length === 0 ? (
          <EmptyState
            art="calm"
            title={state === "unread" ? tr("Nothing unread") : state === "all" ? tr("No alerts yet") : tr("No open alerts")}
            text={tr("CowSync checks fences, vitals, collars, disease findings and milk on its own and lists anything that needs you here. These are rule-based checks, not a diagnosis.")}
          />
        ) : (
          <ul className="frm-alerts-list">
            {rows.map((a) => {
              const href = alertHref(a);
              return (
                <li key={a.id} className={`frm-arow${!a.read && !a.resolved_at ? " unread" : ""}`}>
                  <span className={`thumb ${ALERT_TONE[a.kind]}`} aria-hidden="true">
                    <Icon name={ALERT_ICON[a.kind]} size={16} />
                  </span>
                  <div className="frm-arow-main">
                    <b>{a.title}</b>
                    {a.body && <p>{a.body}</p>}
                    <span className="frm-arow-meta">
                      {a.severity === "high" && <span className="frm-sev">{tr("Urgent")}</span>}
                      <span>{tr(KIND_TEXT[a.kind])}</span>
                      <span aria-hidden="true">·</span>
                      <span>{f.when(a.created_at)}</span>
                      {a.resolved_at && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="chip chip-ok">{tr("Resolved {when}", { when: f.when(a.resolved_at) })}</span>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="frm-arow-act">
                    {!a.read && !a.resolved_at && (
                      <button type="button" className="btn btn-ghost btn-sm" aria-label={tr("Mark read: {title}", { title: a.title })} onClick={() => markRead(a)} disabled={busy === a.id}>
                        {tr("Mark read")}
                      </button>
                    )}
                    <Link className="btn btn-secondary btn-sm" href={href} aria-label={`${a.kind === "fence" ? tr("View on map") : a.cow_id ? tr("Open cow") : tr("Open")}: ${a.title}`} onClick={() => !a.read && void api(`farm/alerts/${a.id}/read`, { method: "POST" }).then(reloadAlerts, () => {})}>
                      {a.kind === "fence" ? tr("View on map") : a.cow_id ? tr("Open cow") : tr("Open")}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {data && data.pages > 1 && <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("alerts")} onPage={(p) => set({ page: p }, { resetPage: false })} />}
    </>
  );
}
