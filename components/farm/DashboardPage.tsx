"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/public/Icon";
import { BarChart, LineChart } from "@/components/console/charts";
import { EmptyState } from "@/components/console/ui";
import { useApi } from "@/lib/console/hooks";
import { useFarm } from "@/components/farm/FarmShell";
import { FarmErrorState, fmtDay, fmtTime, MilkDialog } from "@/components/farm/bits";
import { ALERT_ICON, alertHref, api, litresText, plural, type Dashboard } from "@/lib/farm/api";

const greeting = (h: number) => (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
const monthName = (iso: string, long = true) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { month: long ? "long" : "short" });

export default function FarmDashboard() {
  const { ctx, scope, reloadAlerts } = useFarm();
  const { data: d, error, loading, reload } = useApi<Dashboard>(`farm/dashboard/${scope ? `?farm=${scope}` : ""}`);
  const [milkOpen, setMilkOpen] = useState(false);
  // The greeting depends on the viewer's clock, so it is set after the first paint (no hydration mismatch).
  const [hello, setHello] = useState("Welcome back");
  useEffect(() => setHello(greeting(new Date().getHours())), []);

  const scopeName = scope ? ctx.farms.find((f) => f.id === scope)?.name || "This farm" : "All farms";
  const attention = d?.attention || [];
  const today = d ? new Date(d.today + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "";

  const head = (
    <div className="pagehead">
      <div className="frm-greet">
        <h1>
          {hello}
          {ctx.user.first_name ? `, ${ctx.user.first_name}` : ""}
        </h1>
        <p className="muted">
          {today}
          {d && (attention.length ? ` · ${plural(attention.length, "thing")} need${attention.length === 1 ? "s" : ""} your attention` : " · Nothing needs your attention")}
        </p>
      </div>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => setMilkOpen(true)} disabled={!ctx.cows}>
          <Icon name="milk" size={16} />
          Log milk
        </button>
      </div>
    </div>
  );

  if (!ctx.farms.length)
    return (
      <>
        {head}
        <div className="card">
          <EmptyState
            art="pasture"
            title="Add your first farm"
            text="Start with a farm: its name and where it is. Then add your cows and start logging milk."
            action={
              <Link className="btn btn-primary" href="/farm/farms?new=1">
                <Icon name="plus" size={16} />
                Add a farm
              </Link>
            }
          />
        </div>
      </>
    );

  if (error && !d)
    return (
      <>
        {head}
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      </>
    );

  const healthyPct = d && d.cows ? Math.round((d.healthy / d.cows) * 100) : 0;
  const thisMonth = d ? monthName(d.today) : "";
  const lastMonth = d?.monthly.length && d.monthly.length > 1 ? monthName(d.monthly[d.monthly.length - 2].month) : "last month";
  const c = d?.collars;

  return (
    <>
      {head}
      {attention.length > 0 && (
        <div className="frm-alerts" role="region" aria-label="Needs attention">
          {attention.slice(0, 2).map((a) => (
            <div key={a.id} className={`alert ${a.severity === "high" ? "alert-bad" : "alert-warn"}`}>
              <Icon name={ALERT_ICON[a.kind]} size={18} />
              <div>
                <b>{a.title}</b>
                <p>{a.body}</p>
              </div>
              <div className="actions">
                {!a.read && (
                  <button aria-label={`Mark read: ${a.title}`}
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      void api(`farm/alerts/${a.id}/read/`, { method: "POST" }).then(() => {
                        reloadAlerts();
                        reload();
                      }, () => {})
                    }
                  >
                    Mark read
                  </button>
                )}
                {alertHref(a).startsWith("/farm") ? (
                  <Link className={`btn btn-sm ${a.severity === "high" ? "btn-danger" : "btn-secondary"}`} href={alertHref(a)} aria-label={`${a.kind === "fence" ? "View on map" : a.cow_id ? "Open cow" : "Open"}: ${a.title}`}>
                    {/* {a.cow_id ? "Open cow" : "Open"} */}
                    {a.kind === "fence" ? "View on map" : a.cow_id ? "Open cow" : "Open"}
                  </Link>
                ) : (
                  <a className={`btn btn-sm ${a.severity === "high" ? "btn-danger" : "btn-secondary"}`} href={alertHref(a)}>
                    View on map
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {attention.length > 2 && <p className="small muted">{plural(attention.length - 2, "more alert")} in the bell at the top.</p>}

      <div className="grid g4">
        {!d ? (
          [0, 1, 2, 3].map((k) => <div key={k} className="card sk adm-statsk" />)
        ) : (
          <>
            <div className="card stat">
              <span className="k">
                <span className="ib tone-brand">
                  <Icon name="farm" size={16} />
                </span>
                Farms
              </span>
              <span className="v">{scope ? 1 : d.farms}</span>
              <span className="small muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {scope ? scopeName : ctx.farms.map((f) => f.location || f.name).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(", ")}
              </span>
            </div>
            <div className="card stat">
              <span className="k">
                <span className="ib tone-herd">
                  <Icon name="cow" size={16} />
                </span>
                Cows
              </span>
              <span className="v">{d.cows.toLocaleString("en-US")}</span>
              <span className={d.cows_added_this_month ? "trend up" : "small muted"}>
                {d.cows_added_this_month ? (
                  <>
                    <Icon name="trend" size={14} />+{d.cows_added_this_month} this month
                  </>
                ) : (
                  "None added this month"
                )}
              </span>
            </div>
            <div className="card stat">
              <span className="k">
                <span className="ib tone-health">
                  <Icon name="milk" size={16} />
                </span>
                Milk in {thisMonth}
              </span>
              <span className="v">
                {Math.round(d.milk_this_month).toLocaleString("en-US")}
                <small>L</small>
              </span>
              {d.milk_change_pct == null ? (
                <span className="small muted">No {lastMonth} records to compare</span>
              ) : (
                <span className={`trend ${d.milk_change_pct >= 0 ? "up" : "down"}`} title={`Compared with the same days of ${lastMonth}`}>
                  <Icon name={d.milk_change_pct >= 0 ? "trend" : "trenddown"} size={14} />
                  {d.milk_change_pct >= 0 ? "+" : ""}
                  {d.milk_change_pct}% vs {lastMonth}
                </span>
              )}
            </div>
            <div className="card stat">
              <span className="k">
                <span className="ib tone-alert">
                  <Icon name="heart" size={16} />
                </span>
                Herd health
              </span>
              <span className="v">
                {d.healthy}
                <small>of {d.cows} healthy</small>
              </span>
              <div className="bar-track" role="img" aria-label={`${healthyPct}% healthy`}>
                <div className="bar-fill" style={{ width: `${healthyPct}%` }} />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Milk production</h3>
              <p>Litres per month, {scope ? scopeName : "all farms"}</p>
            </div>
          </div>
          <div className="card-b adm-chart">
            {!d ? (
              <div className="sk" style={{ height: 220 }} />
            ) : d.monthly.every((m) => !m.litres) ? (
              <EmptyState art="pail" title="No milk logged yet" text="Log each milking and this chart fills in month by month." />
            ) : (
              <LineChart label="Milk production per month in litres" unit="L" series={[{ name: "Milk", color: "var(--s1)", data: d.monthly.map((m) => ({ month: m.month, value: m.litres })) }]} />
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-h">
            <h3>Quick actions</h3>
          </div>
          <div className="card-b frm-quick">
            <Link className="btn btn-secondary btn-block" href="/farm/cows?new=1">
              <Icon name="plus" size={16} />
              Add a cow
            </Link>
            <Link className="btn btn-secondary btn-block" href="/farm/milk?import=1">
              <Icon name="upload" size={16} />
              Import milk from a CSV
            </Link>
            <Link className="btn btn-secondary btn-block" href="/farm/vitals">
              <Icon name="activity" size={16} />
              Check live vitals
            </Link>
            <Link className="btn btn-secondary btn-block" href="/farm/vets">
              <Icon name="steth" size={16} />
              Find a vet
            </Link>
            <div className="divider" style={{ margin: "8px 0" }} />
            {!c ? (
              <div className="sk" style={{ height: 40 }} />
            ) : c.assigned === 0 ? (
              <p className="small muted">No collars are assigned to your cows yet.</p>
            ) : (
              <>
                <div className="frm-row">
                  <span className="small muted">Collars online</span>
                  <b className="frm-num">
                    {c.online} / {c.assigned}
                  </b>
                </div>
                <div className="bar-track" role="img" aria-label={`${c.online} of ${c.assigned} collars online`}>
                  <div className="bar-fill" style={{ width: `${Math.round((c.online / c.assigned) * 100)}%` }} />
                </div>
                {!c.data ? (
                  <span className="small muted">Collar data isn&apos;t connected on the server yet, so collars can&apos;t report.</span>
                ) : c.offline_cows.length ? (
                  <span className="small muted">
                    {c.offline_cows.join(", ")} {c.offline_cows.length === 1 ? "is" : "are"} offline
                  </span>
                ) : c.never ? (
                  <span className="small muted">{plural(c.never, "collar")} hasn&apos;t reported yet</span>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Cow health</h3>
              <p>Cows by status today</p>
            </div>
          </div>
          <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {!d ? (
              <div className="sk" style={{ height: 80 }} />
            ) : d.cows === 0 ? (
              <p className="muted">Add cows to see their health here.</p>
            ) : (
              <>
                <div className="frm-split" role="img" aria-label={`${d.healthy} healthy, ${d.unhealthy} unhealthy`}>
                  {d.healthy > 0 && <i style={{ width: `${(d.healthy / d.cows) * 100}%`, background: "var(--s1)" }} />}
                  {d.unhealthy > 0 && <i style={{ width: `${(d.unhealthy / d.cows) * 100}%`, background: "var(--bad)" }} />}
                </div>
                <div className="frm-legend">
                  <span>
                    <i style={{ background: "var(--s1)" }} />
                    Healthy <b className="frm-num">{d.healthy}</b>
                  </span>
                  <span>
                    <i style={{ background: "var(--bad)" }} />
                    Unhealthy <b className="frm-num">{d.unhealthy}</b>
                  </span>
                </div>
                {d.unhealthy > 0 ? (
                  <Link className="small frm-link" href="/farm/cows?health=unhealthy">
                    See the {plural(d.unhealthy, "unhealthy cow")}
                  </Link>
                ) : null}
                {d.open_findings > 0 && (
                  <Link className="small frm-link" href="/farm/disease">
                    {plural(d.open_findings, "open disease finding")}
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Cow entries</h3>
              <p>New cows added per month</p>
            </div>
          </div>
          <div className="card-b adm-chart">
            {!d ? (
              <div className="sk" style={{ height: 220 }} />
            ) : (
              <BarChart label="New cows added per month" unit="cows" series={{ name: "New cows", color: "var(--s2)", data: d.monthly.map((m) => ({ month: m.month, value: m.new_cows })) }} />
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          <div>
            <h3>Today&apos;s milk log</h3>
            <p>{d ? `${litresText(d.today_litres)} so far, latest first` : "Latest entries"}</p>
          </div>
          <Link className="btn btn-ghost btn-sm" href="/farm/milk">
            All records
            <Icon name="right" size={14} />
          </Link>
        </div>
        {!d ? (
          <div className="card-b">
            <div className="sk" style={{ height: 120 }} />
          </div>
        ) : d.today_log.length === 0 ? (
          <EmptyState art="dawn" title="Nothing logged today" text="Morning and evening milkings you record today appear here." />
        ) : (
          <>
            <div className="tblwrap adm-tbl">
              <table className="tbl">
                <caption className="sr">Today&apos;s milk records</caption>
                <thead>
                  <tr>
                    <th scope="col">Time</th>
                    <th scope="col">Cow</th>
                    <th scope="col">Session</th>
                    <th scope="col" className="r">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {d.today_log.map((m) => (
                    <tr key={m.id}>
                      <td className="nowrap">{fmtTime(m.time) || fmtDay(m.date)}</td>
                      <td>
                        <div className="frm-cowcell">
                          <span className={`adm-thumb none ${m.session === "evening" ? "tone-ins" : "tone-land"}`} style={{ width: 32, height: 32 }} aria-hidden="true">
                            <Icon name={m.session === "evening" ? "moon" : "sun"} size={16} />
                          </span>
                          <div>
                            <b>{m.cow.tag}</b>
                            <span className="small muted">{m.cow.name || m.cow.breed}</span>
                          </div>
                        </div>
                      </td>
                      <td>{m.session === "evening" ? "Evening" : m.session === "morning" ? "Morning" : "–"}</td>
                      <td className="r frm-num">
                        {m.amount} {m.unit_text}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="adm-list" aria-label="Today's milk records">
              {d.today_log.map((m) => (
                <li key={m.id} className="lrow">
                  <div className="adm-list-main">
                    <b>
                      {m.cow.tag}
                      {m.cow.name ? ` · ${m.cow.name}` : ""}
                    </b>
                    <span className="cellsub">
                      {m.session === "evening" ? "Evening" : "Morning"}
                      {m.time ? ` · ${fmtTime(m.time)}` : ""}
                    </span>
                  </div>
                  <div className="adm-list-trail">
                    <b className="frm-num">
                      {m.amount} {m.unit_text}
                    </b>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {loading && d && <span className="sr" role="status">Updating</span>}
      <MilkDialog open={milkOpen} onClose={() => setMilkOpen(false)} onSaved={() => reload()} />
    </>
  );
}
