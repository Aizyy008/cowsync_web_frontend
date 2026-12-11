"use client";
import { Icon } from "@/components/public/Icon";
import type { MonthValue } from "@/lib/admin/api";
import { fmtNum, fmtRs, useApi, useUrlState } from "@/lib/admin/hooks";
import { BarChart, LineChart, ROLE_COLORS } from "../charts";
import { ExportMenu } from "../ExportMenu";
import { ErrorState } from "../ui";

type R = {
  months: number;
  signups: Record<string, MonthValue[]>;
  farms: MonthValue[];
  shops: MonthValue[];
  orders: MonthValue[];
  devices_sold: MonthValue[];
  revenue: MonthValue[];
  totals: { users: number; farms: number; cows: number; shops: number; orders: number; revenue: number };
};

/* Replaced by the CSV, Excel and PDF list below (kept for reference).
const EXPORTS: { name: string; label: string; what: string; personal: boolean }[] = [
  { name: "users", label: "Users", what: "Name, username, role, join date and status", personal: true },
  { name: "farms", label: "Farms", what: "Farm, location, owner and cow count", personal: false },
  { name: "shops", label: "Shops", what: "Shop, location, owner, status and products", personal: false },
  { name: "medicines", label: "Medicines", what: "Medicine, disease and composition", personal: false },
  { name: "vets", label: "Veterinarians", what: "Name, clinic, speciality, fee and address", personal: true },
  { name: "plans", label: "Plans", what: "Plan, billing, price, status and collar", personal: false },
  { name: "queries", label: "Support queries", what: "Name, status and message", personal: true },
];

function ExportRow({ e }: { e: (typeof EXPORTS)[number] }) {
  const [busy, setBusy] = useState(false);
  return (
    <tr>
      <td>
        <b style={{ color: "var(--ink)" }}>{e.label}</b>
        <span className="cellsub" style={{ display: "block" }}>
          {e.what}
        </span>
      </td>
      <td>{e.personal ? <span className="chip chip-warn">Personal data</span> : <span className="chip">Business</span>}</td>
      <td className="r">
        <Btn
          className="btn-secondary btn-sm"
          busy={busy}
          aria-label={`Download ${e.label} as CSV`}
          onClick={async () => {
            setBusy(true);
            try {
              await download(`admin/export/${e.name}/`, `cowsync-${e.name}.csv`);
              toast.success(`${e.label} exported`, { description: e.personal ? "It has personal data. Store it safely and delete it when done." : "Recorded in the audit log." });
            } catch (x) {
              toast.error((x as AdminError).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Icon name="download" size={15} />
          CSV
        </Btn>
      </td>
    </tr>
  );
}

*/

const EXPORTS: { name: string; label: string; what: string; personal: boolean; dates?: boolean }[] = [
  { name: "statistics", label: "Platform statistics", what: "Totals, last 12 months by month, users by role, orders by status", personal: false },
  { name: "users", label: "All users", what: "Name, username, role, masked email, joined, last sign-in, status", personal: true, dates: true },
  { name: "farmers", label: "Farmers", what: "Farmers with their farm and cow counts", personal: true, dates: true },
  { name: "customers", label: "Customers", what: "Customers with their order counts", personal: true, dates: true },
  { name: "farms", label: "Farms", what: "Farm, location, owner, cows, created", personal: false, dates: true },
  { name: "livestock", label: "Livestock", what: "Every cow: farm, owner, breed, age, weight, health, entry date", personal: false, dates: true },
  { name: "subscriptions", label: "Device sales", what: "Farmer, plan, billing, collars, status, sold on, total", personal: false, dates: true },
  { name: "devices", label: "Collar devices", what: "Device, sensors, price", personal: false },
  { name: "plans", label: "Plans", what: "Plan, billing, price, status, collar", personal: false },
  { name: "shops", label: "Shops", what: "Shop, location, owner, status, products", personal: false, dates: true },
  { name: "products", label: "Products", what: "Product, shop, quantity, price, availability", personal: false },
  { name: "orders", label: "Orders", what: "Order, date, customer, shop, status, amount", personal: true, dates: true },
  { name: "payments", label: "Payments", what: "Payment, order, customer, shop, method, amount, status", personal: true, dates: true },
  { name: "queries", label: "Support queries", what: "Name, masked email, status, received, answered, message", personal: true, dates: true },
  { name: "medicines", label: "Medicines", what: "Medicine, disease, composition", personal: false },
  { name: "vets", label: "Veterinarians", what: "Name, clinic, speciality, fee, address", personal: true },
  { name: "activity", label: "Activity log", what: "Who did what and when, with outcome, masked IP and device", personal: true, dates: true },
];

function ExportRow({ e }: { e: (typeof EXPORTS)[number] }) {
  return (
    <tr>
      <td>
        <b style={{ color: "var(--ink)" }}>{e.label}</b>
        <span className="cellsub" style={{ display: "block" }}>
          {e.what}
        </span>
      </td>
      <td>{e.personal ? <span className="chip chip-warn">Personal data</span> : <span className="chip">Business</span>}</td>
      <td className="r">
        <ExportMenu path={`admin/export/${e.name}/`} noun={e.label.toLowerCase()} label="Download" personal={e.personal} dateRange={e.dates} />
      </td>
    </tr>
  );
}

export default function Reports() {
  const url = useUrlState();
  const months = ["6", "12", "24"].includes(url.get("months")) ? url.get("months") : "12";
  const { data, error, loading, reload } = useApi<R>(`admin/reports/?months=${months}`);
  const t = data?.totals;
  const roleSeries = data ? (["Farmer", "Customer", "Shop Owner"] as const).map((r) => ({ name: r === "Shop Owner" ? "Shop owners" : `${r}s`, color: ROLE_COLORS[r], data: data.signups[r] || [] })) : [];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Reports</h1>
          <p>Platform growth, sales and data exports</p>
        </div>
        <div className="actions">
          <label className="sr" htmlFor="rep-months">
            Period
          </label>
          <select id="rep-months" className="select" style={{ width: "auto" }} value={months} onChange={(e) => url.set({ months: e.target.value === "12" ? null : e.target.value })}>
            <option value="6">Last 6 months</option>
            <option value="12">Last 12 months</option>
            <option value="24">Last 24 months</option>
          </select>
        </div>
      </div>
      {error && !data ? (
        <div className="card">
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, opacity: loading && data ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
          <div className="grid g4">
            {!t
              ? [0, 1, 2, 3].map((k) => <div key={k} className="card sk adm-statsk" aria-hidden="true" />)
              : (
                  [
                    ["users", "tone-health", "Accounts", fmtNum(t.users), "All roles"],
                    ["farm", "tone-herd", "Farms", fmtNum(t.farms), `${fmtNum(t.cows)} cows`],
                    ["cart", "tone-land", "Shop orders", fmtNum(t.orders), `${fmtNum(t.shops)} shops`],
                    ["tag", "tone-ins", "Collar revenue", fmtRs(t.revenue), "Plan price plus collars, all time"],
                  ] as const
                ).map(([icon, tone, k, v, sub]) => (
                  <div key={k} className="card stat">
                    <span className="k">
                      <span className={`ib ${tone}`}>
                        <Icon name={icon} size={16} />
                      </span>
                      {k}
                    </span>
                    <span className="v">{v}</span>
                    <span className="stat-sub">{sub}</span>
                  </div>
                ))}
          </div>
          <div className="card">
            <div className="card-h">
              <div>
                <h3>Sign-ups by role</h3>
                <p>New accounts each month</p>
              </div>
              <div className="legend">
                {roleSeries.map((s) => (
                  <span key={s.name}>
                    <i style={{ background: s.color }} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="card-b">{data ? <LineChart series={roleSeries} unit="sign-ups" label="Sign-ups per month by role" area={false} /> : <div className="sk" style={{ height: 220 }} />}</div>
          </div>
          <div className="grid g2">
            <div className="card">
              <div className="card-h">
                <div>
                  <h3>Collar revenue</h3>
                  <p>By month the collars were sold</p>
                </div>
              </div>
              <div className="card-b">{data ? <BarChart series={{ name: "Revenue", color: "var(--s4)", data: data.revenue }} unit="" money label="Collar revenue per month" /> : <div className="sk" style={{ height: 200 }} />}</div>
            </div>
            <div className="card">
              <div className="card-h">
                <div>
                  <h3>Collars sold</h3>
                  <p>Units per month</p>
                </div>
              </div>
              <div className="card-b">{data ? <BarChart series={{ name: "Collars", color: "var(--s1)", data: data.devices_sold }} unit="collars" label="Collars sold per month" /> : <div className="sk" style={{ height: 200 }} />}</div>
            </div>
          </div>
          <div className="card">
            <div className="card-h">
              <div>
                <h3>Farms, shops and orders</h3>
                <p>Added each month</p>
              </div>
              <div className="legend">
                <span>
                  <i style={{ background: "var(--s1)" }} />
                  Farms
                </span>
                <span>
                  <i style={{ background: "var(--s3)" }} />
                  Shops
                </span>
                <span>
                  <i style={{ background: "var(--s2)" }} />
                  Orders
                </span>
              </div>
            </div>
            <div className="card-b">
              {data ? (
                <LineChart
                  area={false}
                  unit=""
                  label="Farms, shops and orders per month"
                  series={[
                    { name: "Farms", color: "var(--s1)", data: data.farms },
                    { name: "Shops", color: "var(--s3)", data: data.shops },
                    { name: "Orders", color: "var(--s2)", data: data.orders },
                  ]}
                />
              ) : (
                <div className="sk" style={{ height: 220 }} />
              )}
            </div>
          </div>
        </div>
      )}
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="card-h">
          <div>
            <h3>Data exports</h3>
            <p>Excel, PDF or CSV of the whole platform. Pick a date range where it applies. Every download is logged.</p>
          </div>
        </div>
        <div className="tblwrap">
          <table className="tbl">
            <caption className="sr">Data exports</caption>
            <thead>
              <tr>
                <th scope="col">Dataset</th>
                <th scope="col">Sensitivity</th>
                <th scope="col">
                  <span className="sr">Download</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {EXPORTS.map((e) => (
                <ExportRow key={e.name} e={e} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
