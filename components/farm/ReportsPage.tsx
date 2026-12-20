"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/public/Icon";
import { LineChart } from "@/components/console/charts";
import { ExportMenu } from "@/components/console/ExportMenu";
import { type Col, DataTable, EmptyState } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { useFarm } from "./FarmShell";
import { FarmErrorState, HealthChip } from "./bits";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";

type Report = {
  months: number;
  from: string;
  to: string;
  total_litres: number;
  change_pct: number | null;
  per_cow_day: number | null;
  disease_cases: number;
  disease_high: number;
  breaches: number;
  median_minutes_to_return: number | null;
  milk_by_farm: { months: string[]; farms: { id: number; name: string; litres: number[] }[] };
  disease_by_month: { month: string; counts: Record<string, number> }[];
  top: { cow: { id: number; tag: string; label: string; breed: string }; farm: string; per_day: number; month: number; health: "healthy" | "unhealthy" }[];
  cows_with_records: number;
};

const COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"];
const DISEASE: Record<string, { name: string; color: string }> = {
  LSD: { name: tk("Lumpy skin disease"), color: "var(--s3)" },
  MS: { name: tk("Mastitis"), color: "var(--s4)" },
  FMD: { name: tk("Foot and mouth disease"), color: "var(--s2)" },
};
// const monthName = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
// const monthName = (iso: string | null | undefined) => {
//   const d = iso ? new Date(iso.slice(0, 10) + "T00:00:00") : null;
//   return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }) : "–";
// };
function useMonthName() {
  const f = useFmt();
  return (iso: string | null | undefined) => (iso ? f.date(iso.slice(0, 10) + "T00:00:00", { month: "short", year: "2-digit" }) : "–");
}

function DiseaseBars({ rows }: { rows: Report["disease_by_month"] }) {
  const tr = useT();
  const monthName = useMonthName();
  const dname = (c: string) => (DISEASE[c] ? tr(DISEASE[c].name) : c);
  const codes = Array.from(new Set(rows.flatMap((r) => Object.keys(r.counts))));
  const max = Math.max(1, ...rows.map((r) => Object.values(r.counts).reduce((a, b) => a + b, 0)));
  return (
    <>
      <div className="frm-legend" style={{ marginBottom: 10 }}>
        {codes.map((c) => (
          <span key={c}>
            <i style={{ background: DISEASE[c]?.color || "var(--faint)" }} />
            {dname(c)}
          </span>
        ))}
      </div>
      <ul className="frm-hbars">
        {rows.map((r) => {
          const total = Object.values(r.counts).reduce((a, b) => a + b, 0);
          return (
            <li key={r.month}>
              <span className="frm-hb-k">{monthName(r.month)}</span>
              <span className="frm-hb-bar" role="img" aria-label={`${monthName(r.month)}: ${total ? codes.filter((c) => r.counts[c]).map((c) => `${r.counts[c]} ${dname(c)}`).join("، ") : tr("no cases")}`}>
                {codes.map((c) => (r.counts[c] ? <i key={c} style={{ width: `${(r.counts[c] / max) * 100}%`, background: DISEASE[c]?.color || "var(--faint)" }} /> : null))}
              </span>
              <span className="frm-hb-v">{total}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function ReportsPage() {
  const tr = useT();
  const fm = useFmt();
  const litresText = fm.litres;
  const minutesText = fm.mins;
  const { ctx, scope } = useFarm();
  const url = useUrlState();
  const months = ["1", "3"].includes(url.get("months")) ? Number(url.get("months")) : 6;
  const { data: r, error, loading, reload } = useApi<Report>(qs("farm/reports", { months, farm: scope }));
  const farmName = scope ? ctx.farms.find((f) => f.id === scope)?.name : null;

  const router = useRouter();
  type Top = Report["top"][number] & { id: number; rank: number };
  const cols: Col<Top>[] = [
    { key: "rank", head: "#", width: "48px", cell: (t) => <span className="frm-num">{t.rank}</span> },
    { key: "cow", head: tr("Cow"), cell: (t) => <b style={{ fontWeight: 600 }}>{t.cow.label || t.cow.tag}</b> },
    { key: "breed", head: tr("Breed"), cell: (t) => tr(t.cow.breed) },
    { key: "farm", head: tr("Farm"), cell: (t) => t.farm },
    { key: "day", head: tr("Per day"), className: "r", cell: (t) => <span className="frm-num">{litresText(t.per_day)}</span> },
    { key: "total", head: tr("In the period"), className: "r", cell: (t) => <span className="frm-num">{litresText(t.month)}</span> },
    { key: "health", head: tr("Health"), cell: (t) => <HealthChip health={t.health} /> },
  ];

  const change = r?.change_pct;
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Reports")}</h1>
          <p className="muted">
            {r ? tr("{from} to {to}", { from: fm.date(r.from), to: fm.date(r.to) }) : tr("How your herd is doing over time")}
            {farmName ? ` · ${farmName}` : ""}
          </p>
        </div>
        <div className="actions">
          <div className="seg3" role="radiogroup" aria-label={tr("Period")} style={{ width: "auto" }}>
            {[1, 3, 6].map((m) => (
              <button key={m} type="button" role="radio" aria-checked={months === m} className={months === m ? "on" : ""} onClick={() => url.set({ months: m === 6 ? null : m })}>
                {m === 1 ? tr("1 month") : tr("{n} months", { n: m })}
              </button>
            ))}
          </div>
          {scope ? <ExportMenu path={`me/farms/${scope}/report/`} noun={tr("{name} report", { name: farmName || tr("farm") })} personal label={tr("Farm report")} className="btn-secondary" /> : null}
        </div>
      </div>

      {error && !r ? (
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      ) : (
        <div style={{ opacity: loading && r ? 0.6 : 1 }} aria-busy={loading}>
          <div className="grid g4">
            {!r
              ? [0, 1, 2, 3].map((k) => <div key={k} className="card sk adm-statsk" />)
              : (
                  [
                    [tr("Milk"), litresText(r.total_litres), "milk", "tone-herd", change == null ? tr("No earlier period to compare") : change >= 100 ? tr("{n} times the period before", { n: fm.num(1 + change / 100) }) : change >= 0 ? tr("Up {pct}% on the period before", { pct: Math.abs(change).toFixed(1) }) : tr("Down {pct}% on the period before", { pct: Math.abs(change).toFixed(1) })],
                    [tr("Per cow per day"), r.per_cow_day == null ? "–" : litresText(r.per_cow_day), "cow", "tone-brand", r.cows_with_records ? tr("Across {cows} with records", { cows: fm.plural(r.cows_with_records, "cow") }) : tr("No milk records yet")],
                    [tr("Disease cases"), fm.num(r.disease_cases), "steth", "tone-health", r.disease_high ? tr("{n} of them high severity", { n: r.disease_high }) : tr("None of high severity")],
                    [tr("Fence breaches"), fm.num(r.breaches), "fence", "tone-land", r.median_minutes_to_return == null ? tr("No cow came back yet") : tr("Back in {time}, typically", { time: minutesText(r.median_minutes_to_return) })],
                  ] as const
                ).map(([k, v, icon, tone, hint], i) => (
                  <div key={k} className="card stat">
                    <span className="k">
                      <span className={`ib ${tone}`}>
                        <Icon name={icon} size={16} />
                      </span>
                      {k}
                    </span>
                    {/* <span className="v">{v}</span> */}
                    <span className="v">{v == null || v === "null" ? "–" : v}</span>
                    <span className={`small ${i === 0 && change != null && change < 0 ? "frm-down" : "muted"}`}>{hint}</span>
                  </div>
                ))}
          </div>

          {r && (
            <>
              <div className="grid g-main" style={{ marginTop: 16 }}>
                <div className="card">
                  <div className="card-h">
                    <div>
                      <h3>{tr("Milk by farm")}</h3>
                      <p>{tr("Litres per month")}</p>
                    </div>
                    {r.milk_by_farm.farms.length > 1 && (
                      <div className="frm-legend">
                        {r.milk_by_farm.farms.map((f, k) => (
                          <span key={f.id}>
                            <i style={{ background: COLORS[k % COLORS.length] }} />
                            {f.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="card-b adm-chart">
                    {r.milk_by_farm.farms.every((f) => f.litres.every((v) => !v)) ? (
                      <EmptyState art="harvest" title={tr("No milk in this period")} text={<>{tr("Log milkings on the")} <Link className="frm-link" href="/farm/milk">{tr("Milk records")}</Link> {tr("page and the months fill in here.")}</>} />
                    ) : (
                      <LineChart
                        label={tr("Litres of milk per month for each farm")}
                        unit={tr("L")}
                        area={r.milk_by_farm.farms.length === 1}
                        series={r.milk_by_farm.farms.map((f, k) => ({ name: f.name, color: COLORS[k % COLORS.length], data: r.milk_by_farm.months.map((m, i) => ({ month: m, value: f.litres[i] || 0 })) }))}
                      />
                    )}
                  </div>
                </div>
                <div className="card">
                  <div className="card-h">
                    <div>
                      <h3>{tr("Disease by month")}</h3>
                      <p>{tr("Findings recorded, by disease")}</p>
                    </div>
                  </div>
                  <div className="card-b">
                    {r.disease_by_month.every((m) => !Object.keys(m.counts).length) ? (
                      <p className="muted frm-hint" style={{ padding: "24px 0", textAlign: "center" }}>
                        {tr("No disease was recorded in this period.")}
                      </p>
                    ) : (
                      <DiseaseBars rows={r.disease_by_month} />
                    )}
                  </div>
                </div>
              </div>

              <div className="card" style={{ marginTop: 16, overflow: "hidden" }}>
                <div className="card-h">
                  <div>
                    <h3>{tr("Top producers")}</h3>
                    <p>{tr("Average litres per recorded day")}</p>
                  </div>
                </div>
                {r.top.length === 0 ? (
                  <p className="muted frm-hint" style={{ padding: 20 }}>
                    {tr("No cow has milk records in this period yet.")}
                  </p>
                ) : (
                  <DataTable label={tr("Top producing cows")} rows={r.top.map((t, i) => ({ ...t, id: t.cow.id, rank: i + 1 }))} onOpen={(t) => router.push(`/farm/cows?open=${t.cow.id}`)} title={(t) => t.cow.label || t.cow.tag} sub={(t) => [t.farm, t.per_day == null ? null : tr("{amount} a day", { amount: litresText(t.per_day) })].filter(Boolean).join(" · ") || tr("No milk this period")} trail={(t) => <HealthChip health={t.health} />} cols={cols} />
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
