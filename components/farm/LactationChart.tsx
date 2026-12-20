"use client";
import { useEffect, useMemo, useState } from "react";
import type { Lactation } from "@/lib/farm/api";
import { useFmt, useT } from "@/lib/i18n/client";

const H = 200;
const PL = 40;
const PR = 12;
const PT = 12;
const PB = 26;
const DAY = 864e5;

function useWidth() {
  const [el, ref] = useState<HTMLDivElement | null>(null);
  const [w, setW] = useState(560);
  useEffect(() => {
    if (!el) return;
    const set = () => setW(Math.max(260, Math.round(el.clientWidth) || 560));
    set();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [ref, w] as const;
}

const day = (iso: string) => new Date(iso + "T00:00:00").getTime();

/**
 * Daily litres for the last 90 days as bars, with the expected yield from Wood's lactation curve
 * y = a·t^b·e^(−ct) (t = days since the first record) drawn as a dashed line when the server could fit it.
 */
export default function LactationChart({ points, curve }: { points: { date: string; litres: number }[]; curve: Lactation | null }) {
  const tr = useT();
  const fm = useFmt();
  const [ref, W] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const end = useMemo(() => (points.length ? day(points[points.length - 1].date) : Date.now()), [points]);
  const start = end - 89 * DAY;
  const expected = (ms: number) => {
    if (!curve) return null;
    const t = (ms - day(curve.start)) / DAY + 1;
    return t > 0 ? curve.a * Math.pow(t, curve.b) * Math.exp(-curve.c * t) : null;
  };
  const exp = curve ? Array.from({ length: 90 }, (_, k) => ({ ms: start + k * DAY, v: expected(start + k * DAY) })) : [];
  const max = Math.max(1, ...points.map((p) => p.litres), ...exp.map((e) => e.v || 0)) * 1.1;
  const iw = W - PL - PR;
  const ih = H - PT - PB;
  const x = (ms: number) => PL + ((ms - start) / (89 * DAY)) * iw;
  const y = (v: number) => PT + (1 - v / max) * ih;
  const bw = Math.max(2, iw / 90 - 1.5);
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  const months: { ms: number; label: string }[] = [];
  for (let k = 0; k < 90; k++) {
    const d = new Date(start + k * DAY);
    if (d.getDate() === 1) months.push({ ms: d.getTime(), label: fm.date(d.toISOString(), { month: "short" }) });
  }
  const line = exp.filter((e) => e.v != null).map((e, i) => `${i ? "L" : "M"}${x(e.ms).toFixed(1)} ${y(e.v as number).toFixed(1)}`).join(" ");
  const hp = hover != null ? points[hover] : null;
  const total = points.reduce((t, p) => t + p.litres, 0);
  return (
    <div className="frm-lact" ref={ref}>
      <svg className="viz" viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={curve ? tr("Milk per day for the last 90 days, {n} litres in total, with the expected yield line", { n: fm.num(total) }) : tr("Milk per day for the last 90 days, {n} litres in total", { n: fm.num(total) })} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid-l" x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} />
            <text x={PL - 6} y={y(t) + 4} style={{ textAnchor: "end" }}>
              {t}
            </text>
          </g>
        ))}
        {months.map((m) => (
          <text key={m.ms} x={x(m.ms)} y={H - 8} style={{ textAnchor: "middle" }}>
            {m.label}
          </text>
        ))}
        {points.map((p, i) => {
          const px = x(day(p.date));
          return (
            <rect key={p.date} className="bar" x={(px - bw / 2).toFixed(1)} y={y(p.litres).toFixed(1)} width={bw.toFixed(1)} height={Math.max(0, PT + ih - y(p.litres)).toFixed(1)} rx="1.5" opacity={hover == null || hover === i ? 1 : 0.45} onMouseEnter={() => setHover(i)} />
          );
        })}
        {line && <path className="exp" d={line} />}
      </svg>
      {hp && (
        <div className="tip" style={{ left: `${(x(day(hp.date)) / W) * 100}%`, top: 4, transform: "translateX(-50%)" }}>
          <span>{fm.date(hp.date + "T00:00:00", { day: "numeric", month: "short" })}</span>
          <b>{fm.litres(hp.litres)}</b>
          {curve && expected(day(hp.date)) != null && <span>{tr("Expected {amount}", { amount: fm.litres(expected(day(hp.date)) as number) })}</span>}
        </div>
      )}
    </div>
  );
}
