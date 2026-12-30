"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/public/Icon";
import { EmptyState, SearchBox, SkeletonRows } from "@/components/console/ui";
import { useApi, useUrlState } from "@/lib/console/hooks";
import { useFarm } from "./FarmShell";
import { CollarBadge, FarmErrorState } from "./bits";
import type { Collar } from "@/lib/farm/api";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";

type Field = "temperature" | "heart_rate" | "oxygen_saturation" | "humidity";
const FIELDS: Field[] = ["temperature", "heart_rate", "oxygen_saturation", "humidity"];
type Range = { low: number; high: number; unit: string; name: string };
type Reading = { recorded_at: string | null; position: { lat: number; lng: number } | null; speed: number | null } & { [K in Field]: number | null } & { [K in `${Field}_state`]: "normal" | "low" | "high" | null } & {
  // Sent by the API from 18 Dec 2026; older responses lack them.
  heat_stress?: boolean;
  experimental?: string[];
};
type Vitals = {
  cow: { id: number; tag: string; label: string; breed: string; farm: string };
  collar: Collar;
  connected: boolean;
  reason: string | null;
  reading: Reading | null;
  posture: "lying" | "standing" | null;
  ranges: Record<Field, Range>;
};
type CollarRow = { cow: { id: number; tag: string; label: string; breed: string; farm: string }; collar: Collar; out_of_range: number; recorded_at: string | null };
type CollarList = { results: CollarRow[]; data: boolean; online: number; total: number };
type History = { hours: number; points: ({ t: string } & { [K in Field]: number | null })[] };

// Readings shown without a normal/abnormal verdict until a vet confirms a cattle range.
const NO_VERDICT: Field[] = ["oxygen_saturation"];
const ICON: Record<Field, string> = { temperature: "thermo", heart_rate: "heart", oxygen_saturation: "o2", humidity: "gauge" };
// How far the dial reaches either side of the normal band, so a reading just out of range is still on the dial.
const SPAN: Record<Field, [number, number]> = { temperature: [36.5, 41], heart_rate: [30, 120], oxygen_saturation: [85, 100], humidity: [10, 100] };
const fmt = (f: Field, v: number) => (f === "temperature" ? v.toFixed(1) : Math.round(v).toString());

const REASON: Record<string, string> = {
  firebase: tk("Live collar data isn't connected yet, so this shows the last reading CowSync stored."),
  no_path: tk("This collar hasn't been linked to its data feed yet. Ask CowSync support to finish the setup."),
  error: tk("The collar feed didn't answer just now. Showing the last stored reading; it retries every 10 seconds."),
};

// The half-dial was replaced on 18 Dec 2026 by LiveVital (a live line per vital). Kept for reference.
/*
/** A half-dial with the normal band drawn in, and the needle at the reading. * /
/** note replaces the range line: a heat stress hint, or why a reading has no normal band (experimental). * /
function Dial({ f, v, r, state, note, experimental }: { f: Field; v: number | null; r: Range; state: string | null; note?: string; experimental?: boolean }) {
  const [lo, hi] = SPAN[f];
  const cx = 70, cy = 66, R = 52;
  const ang = (x: number) => Math.PI * (1 - (Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo));
  const pt = (a: number, rr = R) => [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
  const arc = (a0: number, a1: number) => {
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const ticks = Array.from({ length: 11 }, (_, k) => Math.PI * (1 - k / 10));
  const bad = state === "low" || state === "high";
  return (
    <div className={`card frm-dial${bad ? " bad" : ""}${v == null ? " none" : ""}`}>
      <div className="frm-dial-h">
        <span className="thumb tone-health" aria-hidden="true">
          <Icon name={ICON[f]} size={16} />
        </span>
        <b>{r.name}</b>
      </div>
      <svg viewBox="0 0 140 76" role="img" aria-label={v == null ? `${r.name}: no reading` : experimental ? `${r.name} ${fmt(f, v)} ${r.unit}, experimental` : `${r.name} ${fmt(f, v)} ${r.unit}, normal ${r.low} to ${r.high}`}>
        <path d={arc(Math.PI, 0)} fill="none" stroke="var(--line-2)" strokeWidth="8" strokeLinecap="round" />
        {/* No green band for an experimental reading: there is no validated normal range to draw. * /}
        {!experimental && <path d={arc(ang(r.low), ang(r.high))} fill="none" stroke="var(--ok)" strokeOpacity=".55" strokeWidth="8" />}
        {ticks.map((a, k) => {
          const [x0, y0] = pt(a, R - 9);
          const [x1, y1] = pt(a, R - (k % 5 ? 12 : 15));
          return <path key={k} d={`M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}`} stroke="var(--faint)" strokeWidth="1" />;
        })}
        {v != null && (
          <g className="frm-needle" style={{ transform: `rotate(${(-ang(v) * 180) / Math.PI + 180}deg)`, transformOrigin: `${cx}px ${cy}px` }}>
            <path d={`M${cx - R + 14} ${cy} L${cx} ${cy - 2.6} L${cx} ${cy + 2.6} Z`} fill={bad ? "var(--bad)" : "var(--ink)"} />
          </g>
        )}
        <circle cx={cx} cy={cy} r="4.5" fill={bad ? "var(--bad)" : "var(--ink)"} />
      </svg>
      <div className="frm-dial-v">
        <b>{v == null ? "–" : fmt(f, v)}</b>
        <span>{r.unit}</span>
      </div>
      <p className="frm-dial-r">
        {v == null ? "Not measured" : note ? note : bad ? `${state === "high" ? "Above" : "Below"} normal (${r.low} to ${r.high})` : `Normal ${r.low} to ${r.high}`}
      </p>
    </div>
  );
}
*/

function useWidth<T extends HTMLElement>(min = 240) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(min, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [min]);
  return [ref, w] as const;
}

const TONE: Record<Field, string> = { temperature: "#E8590C", heart_rate: "#D6336C", oxygen_saturation: "#1971C2", humidity: "#0C8599" };
type Pt = { t: number; v: number };

/** A live card per vital: the value now, and a line of its recent readings that moves on as new ones arrive. */
function LiveVital({ f, v, r, state, note, pts, at }: { f: Field; v: number | null; r: Range; state: string | null; note?: string; pts: Pt[]; at: string | null }) {
  const tr = useT();
  const fm = useFmt();
  const name = tr(r.name);
  const [ref, W] = useWidth<HTMLDivElement>(80);
  const verdict = !NO_VERDICT.includes(f);
  const bad = verdict && (state === "low" || state === "high");
  const H = 64, P = 6;
  const vs = pts.map((p) => p.v).concat(verdict ? [r.low, r.high] : []);
  const pad = (Math.max(...vs) - Math.min(...vs)) * 0.2 || 1;
  const y0 = Math.min(...vs) - pad, y1 = Math.max(...vs) + pad;
  const t0 = pts[0]?.t ?? 0, t1 = pts[pts.length - 1]?.t ?? 1;
  const X = (t: number) => P + (t1 === t0 ? 1 : (t - t0) / (t1 - t0)) * (W - 2 * P);
  const Y = (x: number) => P + (1 - (x - y0) / (y1 - y0)) * (H - 2 * P);
  const line = pts.map((p, k) => `${k ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  const tone = bad ? "var(--bad)" : TONE[f];
  const gid = `frm-g-${f}`;
  return (
    <div className={`card frm-live${bad ? " bad" : ""}${v == null ? " none" : ""}`}>
      <div className="frm-dial-h">
        <span className="thumb tone-health" aria-hidden="true">
          <Icon name={ICON[f]} size={16} />
        </span>
        <b>{name}</b>
      </div>
      <div className="frm-live-v ltr">
        <b>{v == null ? "–" : fmt(f, v)}</b>
        <span>{tr(r.unit)}</span>
      </div>
      <div ref={ref} className="frm-live-line">
        {pts.length >= 2 ? (
          <svg width={W} height={H} role="img" aria-label={at ? tr("{name}, last {n} readings, latest {when}", { name, n: pts.length, when: fm.when(at) }) : tr("{name}, last {n} readings", { name, n: pts.length })}>
            <defs>
              <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={tone} stopOpacity=".22" />
                <stop offset="1" stopColor={tone} stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Normal band; none for an experimental reading, which has no validated range. */}
            {verdict && <rect x={0} width={W} y={Y(r.high)} height={Math.max(0, Y(r.low) - Y(r.high))} fill="var(--ok)" opacity=".1" />}
            <path d={`${line} L${X(t1).toFixed(1)} ${H} L${X(t0).toFixed(1)} ${H} Z`} fill={`url(#${gid})`} />
            <path className="frm-live-path" d={line} fill="none" stroke={tone} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength={1} />
            {verdict && pts.map((q, k) => (q.v < r.low || q.v > r.high ? <circle key={k} cx={X(q.t)} cy={Y(q.v)} r="2" fill="var(--bad)" /> : null))}
            <circle className="frm-live-ping" cx={X(last.t)} cy={Y(last.v)} r="7" fill={tone} />
            <circle cx={X(last.t)} cy={Y(last.v)} r="3.5" fill={tone} stroke="var(--surface)" strokeWidth="1.5" />
          </svg>
        ) : (
          <p className="muted small">{v == null ? tr("No line yet") : tr("Line starts after the next reading")}</p>
        )}
      </div>
      <p className="frm-dial-r">
        {v == null ? tr("Not measured") : note ? note : bad ? (state === "high" ? tr("Above normal ({low} to {high})", { low: r.low, high: r.high }) : tr("Below normal ({low} to {high})", { low: r.low, high: r.high })) : tr("Normal {low} to {high}", { low: r.low, high: r.high })}
      </p>
    </div>
  );
}

/** One vital over time, with the normal band behind the line. */
function Trend({ h, f, r }: { h: History; f: Field; r: Range }) {
  const tr = useT();
  const fm = useFmt();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [hi, setHi] = useState<number | null>(null);
  const pts = h.points.filter((p) => p[f] != null).map((p) => ({ t: new Date(p.t).getTime(), v: p[f] as number }));
  const H = 180, PL = 40, PR = 12, PT = 12, PB = 26;
  if (pts.length < 2)
    return (
      <div ref={ref} className="frm-trend-empty">
        <p className="muted">{tr("Not enough readings in this window to draw a line.")}</p>
      </div>
    );
  const t0 = Date.now() - h.hours * 3600e3, t1 = Date.now();
  const vs = pts.map((p) => p.v).concat([r.low, r.high]);
  const pad = (Math.max(...vs) - Math.min(...vs)) * 0.15 || 1;
  const y0 = Math.min(...vs) - pad, y1 = Math.max(...vs) + pad;
  const X = (t: number) => PL + ((t - t0) / (t1 - t0)) * (W - PL - PR);
  const Y = (v: number) => PT + (1 - (v - y0) / (y1 - y0)) * (H - PT - PB);
  const d = pts.map((p, k) => `${k ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(" ");
  const ticks = h.hours <= 24 ? 4 : 7;
  // const tl = (t: number) => (h.hours <= 24 ? new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
  const tl = (t: number) => (h.hours <= 24 ? fm.time(new Date(t).toISOString(), { hour: "2-digit", minute: "2-digit", hour12: false }) : fm.date(new Date(t).toISOString(), { day: "numeric", month: "short" }));
  const p = hi != null ? pts[hi] : null;
  return (
    <div ref={ref} className="frm-trend">
      <svg
        width={W}
        height={H}
        role="img"
        aria-label={tr("{name} over the last {h} hours, {n} readings", { name: tr(r.name), h: h.hours, n: pts.length })}
        onMouseLeave={() => setHi(null)}
        onMouseMove={(e) => {
          const x = e.clientX - (e.currentTarget.getBoundingClientRect().left || 0);
          let best = 0;
          pts.forEach((q, k) => Math.abs(X(q.t) - x) < Math.abs(X(pts[best].t) - x) && (best = k));
          setHi(best);
        }}
      >
        <rect x={PL} width={W - PL - PR} y={Y(r.high)} height={Math.max(0, Y(r.low) - Y(r.high))} fill="var(--ok)" opacity=".1" />
        {[r.low, r.high].map((v) => (
          <g key={v}>
            <path d={`M${PL} ${Y(v)} H${W - PR}`} stroke="var(--ok)" strokeOpacity=".5" strokeDasharray="4 4" />
            <text x={PL - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
              {v}
            </text>
          </g>
        ))}
        {Array.from({ length: ticks + 1 }, (_, k) => t0 + ((t1 - t0) * k) / ticks).map((t, k) => (
          <text key={k} x={X(t)} y={H - 6} textAnchor={k === 0 ? "start" : k === ticks ? "end" : "middle"} fontSize="11" fill="var(--muted)">
            {tl(t)}
          </text>
        ))}
        <path d={d} fill="none" stroke="var(--brand-700, #0f7a55)" strokeWidth="2" strokeLinejoin="round" />
        {/* No red dots for an experimental reading (matches UNVALIDATED in the backend's alerts.py). */}
        {!NO_VERDICT.includes(f) && pts.map((q, k) => (q.v < r.low || q.v > r.high ? <circle key={k} cx={X(q.t)} cy={Y(q.v)} r="2.6" fill="var(--bad)" /> : null))}
        {p && (
          <g>
            <path d={`M${X(p.t)} ${PT} V${H - PB}`} stroke="var(--faint)" />
            <circle cx={X(p.t)} cy={Y(p.v)} r="4" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
          </g>
        )}
      </svg>
      {p && (
        <div className="frm-tip" style={{ left: Math.min(W - 150, Math.max(0, X(p.t) - 70)) }}>
          <b className="ltr">
            {fmt(f, p.v)} {tr(r.unit)}
          </b>
          <span>{fm.dateTime(new Date(p.t).toISOString(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      )}
    </div>
  );
}

function CowVitals({ id }: { id: number }) {
  const tr = useT();
  const fm = useFmt();
  const { data, error, reload } = useApi<Vitals>(`farm/cows/${id}/vitals`);
  const [hours, setHours] = useState(24);
  const [field, setField] = useState<Field>("temperature");
  const { data: hist } = useApi<History>(`farm/cows/${id}/vitals/history?hours=${hours}`);
  // Recent readings for the live lines; refreshed every minute, and the newest live reading is added on top.
  const { data: recent, reload: reloadRecent } = useApi<History>(`farm/cows/${id}/vitals/history?hours=6`);
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && reloadRecent(), 60000);
    return () => clearInterval(t);
  }, [reloadRecent]);
  const series = useMemo(() => {
    const out = {} as Record<Field, Pt[]>;
    const rd0 = data?.reading;
    const now = rd0?.recorded_at ? new Date(rd0.recorded_at).getTime() : null;
    for (const f of FIELDS) {
      const pts = (recent?.points ?? []).filter((p) => p[f] != null).map((p) => ({ t: new Date(p.t).getTime(), v: p[f] as number }));
      if (now != null && rd0?.[f] != null && (!pts.length || now > pts[pts.length - 1].t)) pts.push({ t: now, v: rd0[f] as number });
      out[f] = pts.slice(-60);
    }
    return out;
  }, [recent, data]);

  // Live: every 10 seconds while the tab is visible; the server answers 304 when nothing changed.
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && reload(), 10000);
    return () => clearInterval(t);
  }, [reload]);

  if (error && !data) return <div className="card"><FarmErrorState error={error} onRetry={reload} /></div>;
  if (!data || data.cow.id !== id) return <div className="card"><SkeletonRows rows={4} cols={4} /></div>;
  const rd = data.reading;
  const notice = data.reason && data.reason !== "no_collar" ? REASON[data.reason] || REASON.error : null;
  return (
    <div className="frm-vit">
      <div className="frm-vit-h">
        <div style={{ minWidth: 0 }}>
          <h2>{data.cow.label}</h2>
          <p className="muted">
            {tr(data.cow.breed)} · {data.cow.farm}
          </p>
        </div>
        <div className="frm-vit-meta">
          <CollarBadge collar={data.collar} pill />
          {rd?.recorded_at && <span className="muted small">{tr("Reading {when}", { when: fm.when(rd.recorded_at) })}</span>}
          <Link className="btn btn-secondary btn-sm" href={`/farm/cows?open=${data.cow.id}`}>
            {tr("Cow profile")}
          </Link>
        </div>
      </div>
      {data.reason === "no_collar" ? (
        <div className="card">
          <EmptyState art="pulse" title={tr("No collar on this cow")} /* Old: "Collars are fitted by CowSync with your plan. Once one is assigned, …" (farmers now fit their own) */ text={tr("Fit one of your collars from her profile. Its readings then appear here every few seconds.")} />
        </div>
      ) : (
        <>
          {notice && (
            <div className="alert alert-info">
              <Icon name="info" size={16} />
              <span>{tr(notice)}</span>
            </div>
          )}
          {!rd ? (
            <div className="card">
              <EmptyState art="pulse" title={tr("No readings yet")} text={tr("The collar hasn't sent anything CowSync could store. Check it is charged and within range of the barn.")} />
            </div>
          ) : (
            <>
              <div className="frm-dials">
                {FIELDS.map((f) => (
                  <LiveVital
                    key={f}
                    f={f}
                    v={rd[f]}
                    r={data.ranges[f]}
                    state={rd[`${f}_state`]}
                    pts={series[f]}
                    at={rd.recorded_at}
                    note={rd.experimental?.includes(f) ? tr("Experimental, not used for alerts") : f === "temperature" && rd.heat_stress ? tr("Hot and humid: heat stress likely") : undefined}
                  />
                ))}
              </div>
              <div className="frm-vit-extra">
                <div className="card frm-mini">
                  <span className="thumb tone-herd" aria-hidden="true">
                    <Icon name="cow" size={16} />
                  </span>
                  <div>
                    <span className="muted small">{tr("Posture")}</span>
                    <b>{data.posture === "lying" ? tr("Lying down") : data.posture === "standing" ? tr("Standing") : tr("Unknown")}</b>
                  </div>
                </div>
                <div className="card frm-mini">
                  <span className="thumb tone-land" aria-hidden="true">
                    <Icon name="compass" size={16} />
                  </span>
                  <div>
                    <span className="muted small">{tr("Moving at")}</span>
                    <b>{rd.speed != null && rd.speed > 0 ? <span className="ltr">{rd.speed.toFixed(1)} m/s</span> : tr("Still")}</b>
                  </div>
                </div>
                <div className="card frm-mini">
                  <span className="thumb tone-land" aria-hidden="true">
                    <Icon name="pin" size={16} />
                  </span>
                  <div>
                    <span className="muted small">{tr("Position")}</span>
                    {rd.position ? (
                      <Link className="frm-link" href="/farm/geofence">
                        {tr("On the fence map")}
                      </Link>
                    ) : (
                      <b>{tr("No GPS fix")}</b>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
          <section className="card frm-vit-hist" aria-labelledby="frm-hist-h">
            <div className="frm-side-h">
              <h3 id="frm-hist-h">{tr("History")}</h3>
              <div className="seg3" role="radiogroup" aria-label={tr("Window")} style={{ width: "auto" }}>
                {[6, 24, 72, 168].map((hh) => (
                  <button key={hh} type="button" role="radio" aria-checked={hours === hh} className={hours === hh ? "on" : ""} onClick={() => setHours(hh)}>
                    {hh < 48 ? tr("{h} h", { h: hh }) : tr("{d} days", { d: hh / 24 })}
                  </button>
                ))}
              </div>
            </div>
            <div className="frm-tabs" role="group" aria-label={tr("Vital")}>
              {FIELDS.map((f) => (
                <button key={f} type="button" className={`chipbtn${field === f ? " on" : ""}`} aria-pressed={field === f} onClick={() => setField(f)}>
                  {tr(data.ranges[f].name)}
                </button>
              ))}
            </div>
            {hist ? <Trend h={hist} f={field} r={data.ranges[field]} /> : <SkeletonRows rows={3} cols={1} />}
          </section>
        </>
      )}
    </div>
  );
}

export function VitalsPage() {
  const tr = useT();
  const fm = useFmt();
  const { ctx, scope } = useFarm();
  const url = useUrlState();
  const { data, error, reload } = useApi<CollarList>("farm/collars");
  const [q, setQ] = useState("");
  const farmName = scope ? ctx.farms.find((f) => f.id === scope)?.name : null;
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (data?.results ?? []).filter((r) => (!farmName || r.cow.farm === farmName) && (!t || `${r.cow.label} ${r.cow.tag} ${r.cow.breed}`.toLowerCase().includes(t)));
  }, [data, q, farmName]);
  const sel = Number(url.get("cow")) || rows[0]?.cow.id || null;

  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && reload(), 30000);
    return () => clearInterval(t);
  }, [reload]);

  const sub = data ? (data.total ? tr("{n} of {total} collars reporting", { n: data.online ?? 0, total: data.total }) : tr("No collars yet")) : tr("Collar readings for each cow");
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Live vitals")}</h1>
          <p className="muted">{sub}</p>
        </div>
      </div>
      {error && !data ? (
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      ) : !data ? (
        <div className="card">
          <SkeletonRows rows={5} cols={3} />
        </div>
      ) : data.total === 0 ? (
        <div className="card">
          <EmptyState art="pulse" title={tr("No collars on your cows")} text={tr("Each CowSync collar reads temperature, heart rate, blood oxygen and position. Collars come with your plan and are fitted by the CowSync team.")} />
        </div>
      ) : (
        <div className={`frm-vitals${sel ? "" : " is-solo"}`}>
          <aside className="card frm-collars" aria-label={tr("Collared cows")}>
            <SearchBox value={q} onChange={setQ} placeholder={tr("Find a cow")} label={tr("Find a cow")} />
            {rows.length === 0 ? (
              <p className="muted frm-hint" style={{ padding: "12px 4px" }}>
                {tr("No collared cow matches.")}
              </p>
            ) : (
              <ul>
                {rows.map((r) => (
                  <li key={r.cow.id}>
                    <button type="button" className={`frm-collar-row${r.cow.id === sel ? " on" : ""}`} aria-current={r.cow.id === sel ? "true" : undefined} onClick={() => url.set({ cow: r.cow.id }, { resetPage: false })}>
                      <span className="frm-fence-main">
                        <b>{r.cow.label}</b>
                        <span className="muted">{r.recorded_at ? fm.when(r.recorded_at) : tr("No reading yet")}</span>
                      </span>
                      {r.out_of_range > 0 ? <span className="chip tone-alert">{tr("{n} out of range", { n: r.out_of_range })}</span> : <CollarBadge collar={r.collar} />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
          {sel ? <CowVitals key={sel} id={sel} /> : null}
        </div>
      )}
    </>
  );
}
