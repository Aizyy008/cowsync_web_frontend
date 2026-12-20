"use client";
import { useEffect, useState } from "react";
import type { MonthValue } from "@/lib/console/api";
import { localeOf, type Lang } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";

const H = 220;

/** Charts draw at their real pixel width, so axis text stays readable on a phone instead of shrinking with a viewBox. */
function useWidth() {
  const [el, ref] = useState<HTMLDivElement | null>(null); // callback ref: works even if the chart mounts later
  const [w, setW] = useState(640);
  useEffect(() => {
    if (!el) return;
    const set = () => setW(Math.max(260, Math.round(el.clientWidth) || 640));
    set();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [ref, w] as const;
}
const PL = 48;
const PR = 16;
const PT = 14;
const PB = 28;

const monthLabel = (iso: string, long = false, lang: Lang = "en") => {
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(localeOf(lang), long ? { month: "long", year: "numeric" } : { month: "short" });
};

/** Axis top = 4 whole steps of 1, 2 or 5 times a power of ten, so every tick is a whole, friendly number. */
function niceMax(v: number) {
  const raw = Math.max(1, v / 4);
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return Math.max(4, m * p * 4);
  return 40 * p;
}

const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}k` : `${Math.round(n)}`);

export type Series = { name: string; color: string; data: MonthValue[] };

function Frame({ W, max, labels, children, onLeave, label }: { W: number; max: number; labels: string[]; children: React.ReactNode; onLeave: () => void; label: string }) {
  const iw = W - PL - PR;
  const step = labels.length > 1 ? iw / (labels.length - 1) : iw;
  // const every = Math.max(1, Math.ceil(40 / step)); // month labels never collide
  // Room for the longest month name (Urdu names are longer than "Nov"), and counted back from the newest month so the
  // latest one always shows and never lands on top of the label before it.
  const room = Math.max(40, Math.max(0, ...labels.map((l) => l.length)) * 7 + 12);
  const every = Math.max(1, Math.ceil(room / step));
  return (
    <svg className="viz adm-viz" viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={label} onMouseLeave={onLeave}>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = PT + (1 - t) * (H - PT - PB);
        return (
          <g key={t}>
            <line className="grid-l" x1={PL} x2={W - PR} y1={y} y2={y} />
            <text x={PL - 8} y={y + 4} style={{ textAnchor: "end" }}>
              {short(max * t)}
            </text>
          </g>
        );
      })}
      {labels.map((l, i) =>
        (labels.length - 1 - i) % every === 0 ? (
          <text key={i} x={PL + i * step} y={H - 8} style={{ textAnchor: "middle" }}>
            {l}
          </text>
        ) : null,
      )}
      {children}
    </svg>
  );
}

/** Screen readers get the numbers as a table. */
function SrTable({ series, unit }: { series: Series[]; unit: string }) {
  const tr = useT();
  const lang = useLang();
  return (
    <table className="sr">
      <thead>
        <tr>
          <th scope="col">{tr("Month")}</th>
          {series.map((s) => (
            <th key={s.name} scope="col">
              {s.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {series[0]?.data.map((d, i) => (
          <tr key={d.month}>
            <th scope="row">{monthLabel(d.month, true, lang)}</th>
            {series.map((s) => (
              <td key={s.name}>
                {Math.round(s.data[i]?.value || 0).toLocaleString("en-US")} {unit}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function LineChart({ series, unit, label, area = true }: { series: Series[]; unit: string; label: string; area?: boolean }) {
  const lang = useLang();
  const [hi, setHi] = useState<number | null>(null);
  const [ref, W] = useWidth();
  const n = series[0]?.data.length || 0;
  if (!n) return null;
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.data.map((d) => d.value))));
  const iw = W - PL - PR;
  const ih = H - PT - PB;
  const step = n > 1 ? iw / (n - 1) : iw;
  const X = (i: number) => PL + i * step;
  const Y = (v: number) => PT + (1 - v / max) * ih;
  const labels = series[0].data.map((d) => monthLabel(d.month, false, lang));
  return (
    <div className="adm-chart" ref={ref}>
      <Frame W={W} max={max} labels={labels} onLeave={() => setHi(null)} label={label}>
        {series.map((s) => {
          const path = "M" + s.data.map((d, i) => `${X(i).toFixed(1)} ${Y(d.value).toFixed(1)}`).join(" L");
          return (
            <g key={s.name}>
              {area && series.length === 1 && <path d={`${path} L${X(n - 1)} ${H - PB} L${X(0)} ${H - PB} Z`} fill={s.color} fillOpacity=".08" />}
              <path className="ln" d={path} stroke={s.color} />
              {s.data.map((d, i) => (
                <circle key={i} cx={X(i)} cy={Y(d.value)} r={hi === i ? 5 : 3.5} fill="var(--art-paper)" stroke={s.color} strokeWidth="2" />
              ))}
            </g>
          );
        })}
        {hi !== null && <line x1={X(hi)} x2={X(hi)} y1={PT} y2={H - PB} stroke="var(--chart-grid)" strokeDasharray="3 3" />}
        {Array.from({ length: n }).map((_, i) => (
          <rect key={i} className="hit" x={X(i) - step / 2} y={0} width={step} height={H} onMouseEnter={() => setHi(i)} onTouchStart={() => setHi(i)} />
        ))}
      </Frame>
      {hi !== null && (
        <div className="tip" style={{ left: `${(X(hi) / W) * 100}%`, top: `${(Y(Math.max(...series.map((s) => s.data[hi]?.value || 0))) / H) * 100}%` }}>
          {monthLabel(series[0].data[hi].month, true, lang)}
          {series.map((s) => (
            <span key={s.name} className="adm-tip-row">
              <i style={{ background: s.color }} />
              {series.length > 1 ? `${s.name}: ` : ""}
              <b>{Math.round(s.data[hi]?.value || 0).toLocaleString("en-US")}</b> {unit}
            </span>
          ))}
        </div>
      )}
      <SrTable series={series} unit={unit} />
    </div>
  );
}

export function BarChart({ series, unit, label, money = false }: { series: Series; unit: string; label: string; money?: boolean }) {
  const lang = useLang();
  const tr = useT();
  const [hi, setHi] = useState<number | null>(null);
  const [ref, W] = useWidth();
  const n = series.data.length;
  if (!n) return null;
  const max = niceMax(Math.max(1, ...series.data.map((d) => d.value)));
  const iw = W - PL - PR;
  const ih = H - PT - PB;
  const step = n > 1 ? iw / (n - 1) : iw;
  const bw = Math.min(28, step * 0.55);
  const X = (i: number) => PL + i * step;
  // const fmt = (v: number) => (money ? `Rs ${Math.round(v).toLocaleString("en-US")}` : `${Math.round(v).toLocaleString("en-US")} ${unit}`);
  const fmt = (v: number) => (money ? tr("Rs {n}", { n: Math.round(v).toLocaleString("en-US") }) : `${Math.round(v).toLocaleString("en-US")} ${unit}`);
  return (
    <div className="adm-chart" ref={ref}>
      <Frame W={W} max={max} labels={series.data.map((d) => monthLabel(d.month, false, lang))} onLeave={() => setHi(null)} label={label}>
        {series.data.map((d, i) => {
          const hgt = (d.value / max) * ih;
          const x = Math.min(Math.max(X(i) - bw / 2, PL - bw / 2), W - PR - bw / 2);
          return <rect key={i} x={x} y={H - PB - hgt} width={bw} height={Math.max(hgt, d.value > 0 ? 2 : 0)} rx="4" fill={series.color} opacity={hi === null || hi === i ? 1 : 0.45} />;
        })}
        {series.data.map((_, i) => (
          <rect key={i} className="hit" x={X(i) - step / 2} y={0} width={step} height={H} onMouseEnter={() => setHi(i)} onTouchStart={() => setHi(i)} />
        ))}
      </Frame>
      {hi !== null && (
        <div className="tip" style={{ left: `${(X(hi) / W) * 100}%`, top: `${((H - PB - (series.data[hi].value / max) * ih) / H) * 100}%` }}>
          {monthLabel(series.data[hi].month, true, lang)} · <b>{fmt(series.data[hi].value)}</b>
        </div>
      )}
      {/* <SrTable series={[series]} unit={money ? "rupees" : unit} /> */}
      <SrTable series={[series]} unit={money ? tr("rupees") : unit} />
    </div>
  );
}

export const ROLE_COLORS: Record<string, string> = { Customer: "var(--s2)", Farmer: "var(--s1)", "Shop Owner": "var(--s3)", Admin: "var(--s4)" };

export function RoleSplit({ byRole }: { byRole: Record<string, number> }) {
  const tr = useT();
  const order = ["Farmer", "Customer", "Shop Owner", "Admin"];
  const total = order.reduce((a, r) => a + (byRole[r] || 0), 0);
  const name: Record<string, string> = { Farmer: "Farmers", Customer: "Customers", "Shop Owner": "Shop owners", Admin: "Admins" };
  return (
    <div className="adm-split">
      <div className="adm-split-bar" role="img" aria-label={order.map((r) => `${tr(name[r])}: ${byRole[r] || 0}`).join(", ")}>
        {total === 0 ? <span style={{ width: "100%", background: "var(--sunk)" }} /> : order.map((r) => (byRole[r] ? <span key={r} style={{ width: `${((byRole[r] || 0) / total) * 100}%`, background: ROLE_COLORS[r] }} /> : null))}
      </div>
      <ul>
        {order.map((r) => (
          <li key={r}>
            <i style={{ background: ROLE_COLORS[r] }} />
            <span>{tr(name[r])}</span>
            <b className="num">{(byRole[r] || 0).toLocaleString("en-US")}</b>
            <span className="small muted num">{total ? Math.round(((byRole[r] || 0) / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
