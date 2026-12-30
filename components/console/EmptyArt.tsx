/**
 * Empty and error states for the admin console. Every scene is computed (seeded hash, sine, Gaussian,
 * golden angle, Wood's lactation curve), so each page has its own drawing and nothing is reused.
 */
import type { ReactElement } from "react";

export type ArtKind =
  | "users" | "farms" | "shops" | "medicines" | "vets" | "plans" | "devices" | "blog" | "support"
  | "audit" | "search" | "notifications" | "error" | "offline" | "reports" | "letter" | "blocked"
  // farmer workspace (own scenes, never shared with the admin pages)
  | "pasture" | "herd" | "pail" | "sheet" | "calm" | "dawn" | "curve" | "hoofprints" | "gate"
  | "paddock" | "foldmap" | "pulse" | "trail" | "cells" | "shieldleaf" | "route" | "harvest"
  // collars: the admin's stock of them, and the farmer's own
  | "pegs" | "neckband";

const W = 168;
const H = 112;
const h = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const f = (n: number) => n.toFixed(1);
// Colours are CSS variables (styles/console-theme.css) so the art follows light and dark themes.
const C = { ink: "var(--art-ink)", mid: "var(--art-mid)", soft: "var(--art-soft)", pale: "var(--art-pale)", hay: "var(--art-hay)", blue: "var(--art-blue)", plum: "var(--art-plum)", bad: "var(--art-bad)" };

/** Closed organic loop r(θ) = R(1 + a sin 3θ + b cos 5θ), squashed vertically. */
function blob(cx: number, cy: number, R: number, a: number, b: number, p: number, squash = 0.72) {
  const pts: string[] = [];
  for (let k = 0; k <= 64; k++) {
    const t = (k / 64) * Math.PI * 2;
    const r = R * (1 + a * Math.sin(3 * t + p) + b * Math.cos(5 * t));
    pts.push(`${f(cx + r * Math.cos(t))} ${f(cy + r * Math.sin(t) * squash)}`);
  }
  return "M" + pts.join(" L") + "Z";
}

function sine(x0: number, x1: number, y: number, amp: number, waves: number, phase = 0, env = true) {
  const pts: string[] = [];
  for (let k = 0; k <= 48; k++) {
    const u = k / 48;
    const e = env ? Math.sin(Math.PI * u) : 1;
    pts.push(`${f(x0 + (x1 - x0) * u)} ${f(y + amp * e * Math.sin(u * waves * Math.PI * 2 + phase))}`);
  }
  return "M" + pts.join(" L");
}

const scenes: Record<ArtKind, () => ReactElement> = {
  users: () => {
    const dots = Array.from({ length: 21 }, (_, n) => {
      const a = (n * 137.508 * Math.PI) / 180;
      const r = 9.5 * Math.sqrt(n + 1);
      return { x: 84 + r * Math.cos(a), y: 56 + r * Math.sin(a) * 0.62, s: 2.4 + h(n) * 3, c: [C.mid, C.blue, C.hay, C.plum][n % 4] };
    });
    return (
      <>
        {dots.map((d, i) => (
          <circle key={i} cx={f(d.x)} cy={f(d.y)} r={f(d.s)} fill={d.c} opacity={0.18 + h(i, 3) * 0.5} />
        ))}
        <circle cx="84" cy="56" r="17" fill="var(--art-paper)" stroke={C.mid} strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="84" cy="51" r="5" fill={C.pale} stroke={C.ink} strokeWidth="1.5" />
        <path d="M75 64c1.5-5 5-7 9-7s7.5 2 9 7" fill="none" stroke={C.ink} strokeWidth="1.5" strokeLinecap="round" />
      </>
    );
  },
  farms: () => (
    <>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path key={k} d={blob(84, 58, 12 + k * 9, 0.06, 0.03, k * 0.5)} fill="none" stroke={k % 3 === 0 ? C.soft : C.pale} strokeWidth={k % 3 === 0 ? 1.4 : 1} />
      ))}
      <path d={blob(84, 58, 38, 0.1, 0.05, 1.2, 0.66)} fill="rgba(231,181,74,.08)" stroke={C.hay} strokeWidth="1.6" strokeDasharray="6 5" />
      <path d="M72 66V54l12-8 12 8v12z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M80 66v-7h8v7" fill="none" stroke={C.ink} strokeWidth="1.6" />
    </>
  ),
  shops: () => {
    const scallop: string[] = [];
    for (let k = 0; k <= 60; k++) {
      const x = 40 + (88 * k) / 60;
      scallop.push(`${f(x)} ${f(44 + 4 * Math.abs(Math.sin((k / 60) * Math.PI * 5)))}`);
    }
    return (
      <>
        <rect x="44" y="44" width="80" height="50" rx="4" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
        <path d={`M36 44 L44 24 H124 L132 44 Z`} fill={C.pale} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${52 + k * 20} 24 L${48 + k * 22} 44`} stroke={C.mid} strokeWidth="5" opacity=".35" />
        ))}
        <path d={"M" + scallop.join(" L")} fill="none" stroke={C.ink} strokeWidth="1.4" />
        {[60, 74].map((y) => (
          <path key={y} d={`M52 ${y} H116`} stroke={C.soft} strokeWidth="1.4" strokeDasharray="3 5" />
        ))}
        <rect x="76" y="74" width="16" height="20" rx="2" fill={C.pale} stroke={C.ink} strokeWidth="1.4" />
      </>
    );
  },
  medicines: () => {
    const hex = (cx: number, cy: number, r: number) =>
      "M" + Array.from({ length: 6 }, (_, k) => `${f(cx + r * Math.cos((k * Math.PI) / 3))} ${f(cy + r * Math.sin((k * Math.PI) / 3))}`).join(" L") + "Z";
    return (
      <>
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={hex(30 + k * 17, 76 - 9 * Math.sin(k * 1.3), 8)} fill="none" stroke={k % 2 ? C.soft : C.mid} strokeWidth="1.3" opacity=".8" />
        ))}
        <g transform="rotate(-32 104 52)">
          <rect x="74" y="40" width="64" height="24" rx="12" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
          <path d="M106 40v24" stroke={C.ink} strokeWidth="1.6" />
          <rect x="106" y="40" width="32" height="24" rx="12" fill={C.pale} stroke={C.ink} strokeWidth="1.6" />
        </g>
        <path d={sine(20, 150, 98, 3, 4, 0.4)} fill="none" stroke={C.hay} strokeWidth="1.4" />
      </>
    );
  },
  vets: () => {
    // Gaussian P-QRS-T heartbeat.
    const g = (x: number, m: number, s: number, a: number) => a * Math.exp(-((x - m) ** 2) / (2 * s * s));
    const pts: string[] = [];
    for (let k = 0; k <= 140; k++) {
      const x = 14 + k;
      const u = (k % 70) / 70;
      const y = 64 - (g(u, 0.2, 0.03, 5) - g(u, 0.36, 0.012, 6) + g(u, 0.4, 0.014, 30) - g(u, 0.44, 0.012, 9) + g(u, 0.66, 0.05, 8));
      pts.push(`${x} ${f(y)}`);
    }
    return (
      <>
        {[0, 1, 2, 3, 4].map((k) => (
          <path key={k} d={`M14 ${28 + k * 14} H154`} stroke={C.pale} strokeWidth="1" />
        ))}
        <path d={"M" + pts.join(" L")} fill="none" stroke={C.mid} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="140" cy="30" r="12" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
        <path d="M140 24v12M134 30h12" stroke={C.bad} strokeWidth="2" strokeLinecap="round" />
      </>
    );
  },
  plans: () => {
    const layer = (y: number, fill: string, dash?: string) => <path d={`M84 ${y - 14} L122 ${y} L84 ${y + 14} L46 ${y} Z`} fill={fill} stroke={C.ink} strokeWidth="1.5" strokeLinejoin="round" strokeDasharray={dash} />;
    return (
      <>
        {layer(82, "var(--art-paper)")}
        {layer(66, C.pale)}
        {layer(50, "var(--art-paper)")}
        {layer(30, "transparent", "4 4")}
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={f(134 + 8 * Math.cos(k * 2.1))} cy={f(36 + 8 * Math.sin(k * 2.1))} r="2.2" fill={[C.hay, C.mid, C.plum][k]} />
        ))}
      </>
    );
  },
  devices: () => (
    <>
      {Array.from({ length: 48 }, (_, k) => {
        const a = (k / 48) * Math.PI * 2;
        const r0 = k % 4 === 0 ? 30 : 33;
        return <path key={k} d={`M${f(84 + r0 * Math.cos(a))} ${f(56 + r0 * Math.sin(a))} L${f(84 + 36 * Math.cos(a))} ${f(56 + 36 * Math.sin(a))}`} stroke={k % 4 === 0 ? C.mid : C.soft} strokeWidth="1.2" />;
      })}
      <circle cx="84" cy="56" r="22" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
      <rect x="75" y="49" width="18" height="14" rx="3" fill={C.pale} stroke={C.ink} strokeWidth="1.4" />
      {[1, 2, 3].map((k) => (
        <path key={k} d={`M${126 + k * 6} ${30 - k * 2} a${k * 7} ${k * 7} 0 0 1 0 ${k * 14 + 8}`} fill="none" stroke={C.hay} strokeWidth="1.4" opacity={1 - k * 0.25} />
      ))}
    </>
  ),
  blog: () => (
    <>
      <rect x="46" y="14" width="76" height="86" rx="6" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
      <rect x="56" y="24" width="56" height="20" rx="3" fill={C.pale} />
      {Array.from({ length: 6 }, (_, k) => (
        <path key={k} d={`M56 ${54 + k * 7} H${f(56 + 30 + h(k, 7) * 26)}`} stroke={C.soft} strokeWidth="2" strokeLinecap="round" />
      ))}
      <g transform="rotate(38 128 70)">
        <rect x="124" y="40" width="8" height="40" rx="2" fill={C.hay} stroke={C.ink} strokeWidth="1.4" />
        <path d="M124 80l4 8 4-8" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.4" strokeLinejoin="round" />
      </g>
    </>
  ),
  support: () => (
    <>
      <path d="M36 62 L48 32 H120 L132 62 V92 H36 Z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M36 62 H62 L66 72 H102 L106 62 H132" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={sine(40, 128, 82, 2.2, 3)} fill="none" stroke={C.soft} strokeWidth="1.4" />
      <circle cx="120" cy="30" r="11" fill={C.mid} />
      <path d="M115 30l3.5 3.5L125 27" fill="none" stroke="var(--art-paper)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  audit: () => (
    <>
      <path d="M48 14 V100" stroke={C.soft} strokeWidth="1.6" />
      {[0, 1, 2, 3].map((k) => {
        const y = 22 + k * 24;
        const w = 46 + h(k, 11) * 50;
        return (
          <g key={k}>
            <circle cx="48" cy={y} r="5" fill={k === 0 ? C.mid : "var(--art-paper)"} stroke={C.ink} strokeWidth="1.4" />
            <rect x="60" y={y - 6} width={f(w)} height="12" rx="6" fill={k === 0 ? C.pale : "var(--sunk)"} />
          </g>
        );
      })}
      <path d="M128 70l8 4v8c0 7-4 11-8 12-4-1-8-5-8-12v-8z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  search: () => (
    <>
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={blob(70, 52, 10 + k * 10, 0.08, 0.04, k)} fill="none" stroke={C.pale} strokeWidth="1.2" />
      ))}
      <circle cx="74" cy="50" r="22" fill="rgba(255,255,255,.85)" stroke={C.ink} strokeWidth="2" />
      <path d="M90 66 L112 88" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M64 50h20" stroke={C.soft} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
    </>
  ),
  notifications: () => (
    <>
      {[1, 2, 3].map((k) => (
        <circle key={k} cx="84" cy="54" r={14 + k * 11} fill="none" stroke={C.pale} strokeWidth="1.3" />
      ))}
      <path d="M72 66v-12a12 12 0 0 1 24 0v12l4 4H68z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M80 76h8" stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  error: () => (
    <>
      <path d={sine(14, 74, 56, 10, 2, 0, false)} fill="none" stroke={C.soft} strokeWidth="1.8" />
      <path d={sine(94, 154, 56, 10, 2, Math.PI, false)} fill="none" stroke={C.soft} strokeWidth="1.8" />
      <path d="M84 30 L104 66 H64 Z" fill="var(--art-paper)" stroke={C.hay} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M84 44v10M84 59v.5" stroke="var(--warn)" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  offline: () => (
    <>
      {[1, 2, 3].map((k) => (
        <path key={k} d={`M${84 - k * 14} ${70 - k * 8} a${k * 20} ${k * 20} 0 0 1 ${k * 28} 0`} fill="none" stroke={k === 3 ? C.pale : C.soft} strokeWidth="2" strokeLinecap="round" strokeDasharray={k === 3 ? "4 5" : undefined} />
      ))}
      <circle cx="84" cy="74" r="4" fill={C.ink} />
      <path d="M58 30 L110 86" stroke={C.bad} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  reports: () => {
    // Wood's lactation curve y = a t^b e^(-ct), drawn as bars.
    const ys = Array.from({ length: 10 }, (_, k) => {
      const t = k + 1;
      return 14 * Math.pow(t, 0.35) * Math.exp(-0.09 * t);
    });
    const max = Math.max(...ys);
    return (
      <>
        <path d="M24 96 H148" stroke={C.soft} strokeWidth="1.4" />
        {ys.map((y, k) => {
          const hgt = (y / max) * 62;
          return <rect key={k} x={30 + k * 12} y={f(96 - hgt)} width="8" height={f(hgt)} rx="2" fill={k === 3 ? C.mid : C.pale} stroke={k === 3 ? C.ink : "none"} />;
        })}
        <path d={"M" + ys.map((y, k) => `${34 + k * 12} ${f(96 - (y / max) * 62 - 6)}`).join(" L")} fill="none" stroke={C.hay} strokeWidth="1.6" strokeDasharray="3 3" />
      </>
    );
  },
  letter: () => (
    <>
      <path d={sine(16, 152, 92, 4, 2.5, 1)} fill="none" stroke={C.pale} strokeWidth="1.4" strokeDasharray="2 5" />
      <rect x="50" y="30" width="68" height="46" rx="5" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
      <path d="M52 33 L84 56 L116 33" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="116" cy="32" r="6" fill={C.hay} />
    </>
  ),
  blocked: () => (
    <>
      <circle cx="84" cy="56" r="30" fill="var(--art-paper)" stroke={C.bad} strokeWidth="2" />
      <path d="M63 35 L105 77" stroke={C.bad} strokeWidth="2" />
    </>
  ),
  // ---------- farmer workspace ----------
  pasture: () => {
    // Two Gaussian hills as contour bands, a fence line across them and a small barn.
    const hill = (x: number) => 70 - 22 * Math.exp(-((x - 60) ** 2) / 500) - 14 * Math.exp(-((x - 118) ** 2) / 380);
    const line = (dy: number) => "M" + Array.from({ length: 41 }, (_, k) => `${f(10 + k * 3.7)} ${f(hill(10 + k * 3.7) + dy)}`).join(" L");
    return (
      <>
        {[0, 8, 16, 24].map((dy, k) => (
          <path key={dy} d={line(dy)} fill="none" stroke={k === 0 ? C.mid : C.pale} strokeWidth={k === 0 ? 1.6 : 1.1} />
        ))}
        {Array.from({ length: 9 }, (_, k) => {
          const x = 22 + k * 15;
          const y = hill(x) + 12;
          return <path key={k} d={`M${x} ${f(y)} v-9`} stroke={C.hay} strokeWidth="1.6" strokeLinecap="round" />;
        })}
        <path d={"M22 " + f(hill(22) + 7) + Array.from({ length: 9 }, (_, k) => ` L${22 + k * 15} ${f(hill(22 + k * 15) + 7)}`).join("")} fill="none" stroke={C.hay} strokeWidth="1" />
        <path d="M100 44V34l9-6 9 6v10z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M106 44v-5h6v5" fill="none" stroke={C.ink} strokeWidth="1.4" />
      </>
    );
  },
  herd: () => {
    // Golden-angle herd inside a dashed paddock, one cow marked.
    const cows = Array.from({ length: 13 }, (_, n) => {
      const a = n * 2.39996;
      const r = 7.2 * Math.sqrt(n + 0.6);
      return { x: 84 + r * Math.cos(a) * 1.5, y: 58 + r * Math.sin(a) * 0.85 };
    });
    return (
      <>
        <ellipse cx="84" cy="58" rx="66" ry="40" fill="none" stroke={C.soft} strokeWidth="1.4" strokeDasharray="5 5" />
        {cows.map((c, i) => (
          <ellipse key={i} cx={f(c.x)} cy={f(c.y)} rx="5" ry="3.4" fill={i === 4 ? C.hay : C.pale} stroke={i === 4 ? C.ink : C.mid} strokeWidth={i === 4 ? 1.4 : 0.9} />
        ))}
        <circle cx={f(cows[4].x)} cy={f(cows[4].y)} r="10" fill="none" stroke={C.ink} strokeWidth="1" strokeDasharray="2 3" />
      </>
    );
  },
  pail: () => {
    // A milk pail whose surface is a damped sine, with drops falling on a parabola.
    const surf = "M58 46" + Array.from({ length: 25 }, (_, k) => ` L${f(58 + k * 2.17)} ${f(46 + 2.2 * Math.sin(k * 0.9) * Math.exp(-k / 18))}`).join("");
    return (
      <>
        <path d={sine(14, 154, 100, 2.5, 3, 0.8)} fill="none" stroke={C.pale} strokeWidth="1.3" />
        <path d="M56 42 L64 94 H104 L112 42 Z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <path d={surf} fill="none" stroke={C.mid} strokeWidth="1.4" />
        <path d="M56 42 C60 18 108 18 112 42" fill="none" stroke={C.ink} strokeWidth="1.4" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${120 + k * 9} ${f(28 + k * k * 5)} q2 4 0 6 q-2 -2 0 -6z`} fill={C.blue} opacity={0.5 + k * 0.15} />
        ))}
      </>
    );
  },
  sheet: () => (
    // A spreadsheet: rows of cells, one column of row checks, one row flagged.
    <>
      <rect x="34" y="22" width="100" height="72" rx="6" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.6" />
      {[0, 1, 2, 3, 4].map((r) => (
        <g key={r}>
          <path d={`M34 ${36 + r * 12} H134`} stroke={C.pale} strokeWidth="1" />
          {[0, 1, 2].map((c) => (
            <rect key={c} x={42 + c * 24} y={27 + r * 12} width={10 + h(r * 3 + c) * 10} height="4" rx="2" fill={r === 0 ? C.mid : C.soft} opacity={r === 0 ? 0.9 : 0.6} />
          ))}
          {r > 0 &&
            (r === 3 ? (
              <path d={`M118 ${26 + r * 12} l6 6 m0 -6 l-6 6`} stroke={C.bad} strokeWidth="1.5" strokeLinecap="round" />
            ) : (
              <path d={`M117 ${29 + r * 12} l3 3 l6 -6`} fill="none" stroke={C.mid} strokeWidth="1.5" strokeLinecap="round" />
            ))}
        </g>
      ))}
      <path d="M110 22 V94" stroke={C.pale} strokeWidth="1" />
    </>
  ),
  calm: () => {
    // Circadian sine (a day of steady readings) with the sun on its crest.
    const pts = Array.from({ length: 61 }, (_, k) => `${f(14 + k * 2.33)} ${f(66 - 16 * Math.sin((k / 60) * Math.PI * 2 - Math.PI / 2 + 0.4))}`);
    return (
      <>
        <path d="M14 66 H154" stroke={C.pale} strokeWidth="1" strokeDasharray="3 5" />
        <path d={"M" + pts.join(" L")} fill="none" stroke={C.mid} strokeWidth="1.6" />
        <circle cx="76" cy="49" r="8" fill={C.hay} opacity=".85" />
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k * Math.PI) / 4;
          return <path key={k} d={`M${f(76 + 11 * Math.cos(a))} ${f(49 + 11 * Math.sin(a))} L${f(76 + 15 * Math.cos(a))} ${f(49 + 15 * Math.sin(a))}`} stroke={C.hay} strokeWidth="1.3" strokeLinecap="round" />;
        })}
        <path d="M70 90 l5 5 l10 -10" fill="none" stroke={C.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  },
  dawn: () => (
    // Sunrise over the horizon: the day's log hasn't started.
    <>
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${84 - 26 - k * 12} 76 A ${26 + k * 12} ${26 + k * 12} 0 0 1 ${84 + 26 + k * 12} 76`} fill="none" stroke={k === 0 ? C.hay : C.pale} strokeWidth={k === 0 ? 1.8 : 1} strokeDasharray={k ? "3 5" : undefined} />
      ))}
      <path d="M84 76 m-14 0 a14 14 0 0 1 28 0z" fill={C.hay} opacity=".7" />
      <path d="M16 76 H152" stroke={C.ink} strokeWidth="1.6" />
      <path d={sine(26, 142, 90, 2.5, 4, 0)} fill="none" stroke={C.soft} strokeWidth="1.2" />
    </>
  ),
  curve: () => {
    // Wood's lactation curve y = a t^b e^(-ct), dotted: not enough records yet to fit it.
    const pts = Array.from({ length: 50 }, (_, k) => {
      const t = 1 + k * 6;
      const y = 15.5 * Math.pow(t, 0.21) * Math.exp(-0.0032 * t);
      return `${f(20 + k * 2.6)} ${f(92 - (y - 14) * 3.1)}`;
    });
    return (
      <>
        <path d="M20 92 H150 M20 92 V20" stroke={C.soft} strokeWidth="1.2" />
        <path d={"M" + pts.join(" L")} fill="none" stroke={C.mid} strokeWidth="1.6" strokeDasharray="2 4" strokeLinecap="round" />
        {[3, 7, 12].map((k) => {
          const [x, y] = pts[k].split(" ");
          return <circle key={k} cx={x} cy={y} r="3" fill={C.hay} stroke={C.ink} strokeWidth="1" />;
        })}
      </>
    );
  },
  hoofprints: () => (
    // A trail of hoofprints that stops at a magnifier: nothing matched.
    <>
      {Array.from({ length: 6 }, (_, k) => {
        const x = 22 + k * 15;
        const y = 78 - 6 * Math.sin(k * 0.9);
        return (
          <g key={k} opacity={0.35 + k * 0.1}>
            <ellipse cx={x - 2.4} cy={f(y + (k % 2 ? 4 : -4))} rx="2" ry="3.2" fill={C.mid} />
            <ellipse cx={x + 2.4} cy={f(y + (k % 2 ? 4 : -4))} rx="2" ry="3.2" fill={C.mid} />
          </g>
        );
      })}
      <circle cx="124" cy="48" r="16" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.8" />
      <path d="M136 60 L148 72" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M118 48 h12" stroke={C.soft} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  gate: () => (
    // A farm gate swung open on its hinge (arc of the swing drawn): something on the page broke loose.
    <>
      <path d="M20 88 H148" stroke={C.soft} strokeWidth="1.4" />
      <path d="M50 88 V40 M118 88 V40" stroke={C.ink} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M50 46 A 52 52 0 0 1 98 70" fill="none" stroke={C.pale} strokeWidth="1.2" strokeDasharray="3 4" />
      <g transform="rotate(38 50 64)">
        <rect x="50" y="48" width="56" height="30" rx="2" fill="none" stroke={C.mid} strokeWidth="1.8" />
        <path d="M50 78 L106 48 M64 48 v30 M78 48 v30 M92 48 v30" stroke={C.mid} strokeWidth="1.2" />
      </g>
      <circle cx="124" cy="34" r="5" fill={C.bad} opacity=".85" />
    </>
  ),
  paddock: () => {
    // Fence posts placed on an organic field outline r(θ), with the first post pulsing where drawing starts.
    const cx = 84, cy = 58, R = 40;
    const posts = Array.from({ length: 9 }, (_, k) => {
      const t = (k / 9) * Math.PI * 2 + 0.3;
      const r = R * (1 + 0.12 * Math.sin(3 * t + 1.1) + 0.06 * Math.cos(5 * t));
      return [cx + r * Math.cos(t), cy + r * Math.sin(t) * 0.62] as const;
    });
    return (
      <>
        <path d={blob(cx, cy, R, 0.12, 0.06, 1.1, 0.62)} fill="none" stroke={C.pale} strokeWidth="1.2" strokeDasharray="2 5" />
        <path d={"M" + posts.slice(0, 6).map(([x, y]) => `${f(x)} ${f(y)}`).join(" L")} fill="none" stroke={C.mid} strokeWidth="1.8" strokeLinejoin="round" />
        {posts.map(([x, y], k) => (
          <g key={k} opacity={k < 6 ? 1 : 0.4}>
            <path d={`M${f(x)} ${f(y)} v-8`} stroke={k < 6 ? C.ink : C.soft} strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
        <circle cx={f(posts[0][0])} cy={f(posts[0][1] - 8)} r="3.4" fill={C.hay} />
        <circle cx={f(posts[0][0])} cy={f(posts[0][1] - 8)} r="7" fill="none" stroke={C.hay} strokeWidth="1" opacity=".5" />
      </>
    );
  },
  foldmap: () => {
    // A folded paper map with contour rings and no signal pin: the live map isn't available.
    const panels = [[30, 30], [66, 24], [102, 30]] as const;
    return (
      <>
        {panels.map(([x, y], k) => (
          <path key={k} d={`M${x} ${y} L${x + 36} ${k === 1 ? y + 6 : y - 6} L${x + 36} ${(k === 1 ? y + 6 : y - 6) + 56} L${x} ${y + 56} Z`} fill="var(--art-paper)" stroke={C.soft} strokeWidth="1.2" />
        ))}
        {[10, 17, 24].map((r, k) => (
          <ellipse key={k} cx="84" cy="60" rx={r * 1.5} ry={r * 0.8} fill="none" stroke={k === 0 ? C.mid : C.pale} strokeWidth="1.1" />
        ))}
        <path d="M84 36 c-7 0 -11 5 -11 10 c0 8 11 17 11 17 s11 -9 11 -17 c0 -5 -4 -10 -11 -10z" fill="none" stroke={C.ink} strokeWidth="1.7" />
        <path d="M78 41 L90 53" stroke={C.bad} strokeWidth="1.8" strokeLinecap="round" />
      </>
    );
  },
  pulse: () => {
    // A bovine heartbeat as a sum of Gaussians (P, QRS, T waves), flat-lining into a collar ring.
    const g = (x: number, m: number, s: number, a: number) => a * Math.exp(-((x - m) ** 2) / (2 * s * s));
    const beat = (x: number) => g(x, 10, 3, 4) - g(x, 18, 1.2, 5) + g(x, 21, 1.4, 26) - g(x, 24, 1.3, 8) + g(x, 34, 4.5, 7);
    const pts: string[] = [];
    for (let x = 0; x <= 104; x += 1) pts.push(`${f(14 + x)} ${f(62 - (x < 46 ? beat(x) : x < 92 ? beat(x - 46) * 0.45 : 0))}`);
    return (
      <>
        <path d={"M" + pts.join(" L")} fill="none" stroke={C.mid} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M118 62 H128" stroke={C.pale} strokeWidth="1.4" strokeDasharray="2 3" />
        <circle cx="142" cy="62" r="13" fill="none" stroke={C.ink} strokeWidth="1.8" />
        <circle cx="142" cy="62" r="4" fill={C.hay} />
        <path d="M142 49 v-6 M142 81 v-6" stroke={C.soft} strokeWidth="1.4" strokeLinecap="round" />
      </>
    );
  },
  trail: () => (
    // A timeline of events on a gently winding line, the newest at the top highlighted.
    <>
      {Array.from({ length: 5 }, (_, k) => {
        const y = 22 + k * 17;
        const x = 50 + 8 * Math.sin(k * 1.3);
        return (
          <g key={k} opacity={1 - k * 0.15}>
            {k < 4 && <path d={`M${f(x)} ${y} Q ${f(x + 10 * Math.cos(k))} ${y + 8} ${f(50 + 8 * Math.sin((k + 1) * 1.3))} ${y + 17}`} fill="none" stroke={C.pale} strokeWidth="1.4" />}
            <circle cx={f(x)} cy={y} r={k ? 4 : 5.5} fill={k ? "var(--art-paper)" : C.hay} stroke={k ? C.mid : C.ink} strokeWidth="1.6" />
            <rect x={f(x + 14)} y={y - 3} width={52 - k * 5} height="6" rx="3" fill={k ? C.soft : C.mid} opacity={k ? 0.5 : 0.85} />
          </g>
        );
      })}
    </>
  ),
  cells: () => {
    // Cells under a lens: golden-angle scatter inside a circle, all calm (no finding).
    const pts = Array.from({ length: 22 }, (_, n) => {
      const a = n * 2.39996, r = 5.2 * Math.sqrt(n + 0.5);
      return [84 + r * Math.cos(a), 56 + r * Math.sin(a)] as const;
    });
    return (
      <>
        <circle cx="84" cy="56" r="32" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.8" />
        {pts.map(([x, y], k) => (
          <ellipse key={k} cx={f(x)} cy={f(y)} rx={f(2.6 + h(k, 3) * 1.6)} ry={f(2 + h(k, 5) * 1.4)} fill="none" stroke={k % 5 ? C.soft : C.mid} strokeWidth="1.1" />
        ))}
        <path d="M107 79 L128 100" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M30 96 H62" stroke={C.pale} strokeWidth="1.2" />
      </>
    );
  },
  shieldleaf: () => (
    // A shield whose outline is a superellipse, with a leaf vein drawn as a sine inside.
    <>
      <path d={(() => {
        const pts: string[] = [];
        for (let k = 0; k <= 60; k++) {
          const t = (k / 60) * Math.PI * 2;
          const c = Math.cos(t), s2 = Math.sin(t);
          const x = 84 + 30 * Math.sign(c) * Math.abs(c) ** 0.6;
          const y = 52 + (s2 > 0 ? 44 * s2 ** 1.6 : 30 * Math.sign(s2) * Math.abs(s2) ** 0.5);
          pts.push(`${f(x)} ${f(y)}`);
        }
        return "M" + pts.join(" L") + "Z";
      })()} fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.8" />
      <path d="M84 34 C 100 44 100 70 84 84 C 68 70 68 44 84 34 Z" fill="none" stroke={C.mid} strokeWidth="1.6" />
      <path d="M84 38 V82" stroke={C.mid} strokeWidth="1.2" />
      {[46, 56, 66].map((y, k) => (
        <path key={k} d={`M84 ${y} l${7 - k} -5 M84 ${y} l-${7 - k} -5`} stroke={C.soft} strokeWidth="1.1" />
      ))}
    </>
  ),
  route: () => {
    // A road from you to a clinic: a cubic Bezier with dashes, two pins and distance rings.
    return (
      <>
        {[10, 18].map((r, k) => (
          <circle key={k} cx="34" cy="78" r={r} fill="none" stroke={C.pale} strokeWidth="1" opacity={0.8 - k * 0.3} />
        ))}
        <path d="M34 78 C 70 96, 70 30, 132 34" fill="none" stroke={C.soft} strokeWidth="6" strokeLinecap="round" />
        <path d="M34 78 C 70 96, 70 30, 132 34" fill="none" stroke={C.mid} strokeWidth="1.6" strokeDasharray="5 5" />
        <circle cx="34" cy="78" r="5" fill={C.blue} stroke="var(--art-paper)" strokeWidth="2" />
        <path d="M132 14 c-8 0 -12 6 -12 11 c0 9 12 18 12 18 s12 -9 12 -18 c0 -5 -4 -11 -12 -11z" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.7" />
        <path d="M132 20 v10 M127 25 h10" stroke={C.bad} strokeWidth="1.8" strokeLinecap="round" />
      </>
    );
  },
  harvest: () => {
    // Monthly yield bars that follow a damped seasonal sine, with a trend line through their tops.
    const n = 8;
    const v = (k: number) => 22 + 26 * (0.6 + 0.4 * Math.sin(k * 0.8 + 0.6)) * (1 - k * 0.03);
    return (
      <>
        <path d="M22 92 H148" stroke={C.soft} strokeWidth="1.2" />
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={28 + k * 15} y={f(92 - v(k))} width="9" height={f(v(k))} rx="2" fill={k === n - 1 ? C.hay : C.pale} opacity={k === n - 1 ? 0.9 : 0.7} />
        ))}
        <path d={"M" + Array.from({ length: n }, (_, k) => `${32.5 + k * 15} ${f(92 - v(k) - 6)}`).join(" L")} fill="none" stroke={C.mid} strokeWidth="1.6" strokeDasharray="4 3" />
      </>
    );
  },
  pegs: () => {
    // Collars hanging on a rail: superellipses |x/a|^n + |y/b|^n = 1, each with its sensor box at the lowest point.
    const loop = (cx: number, cy: number, a: number, b: number) => {
      const pts = Array.from({ length: 65 }, (_, k) => {
        const t = (k / 64) * Math.PI * 2;
        const p = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / 2.5);
        return `${f(cx + a * p(Math.cos(t)))} ${f(cy + b * p(Math.sin(t)))}`;
      });
      return "M" + pts.join(" L") + "Z";
    };
    return (
      <>
        <path d="M18 20 H150" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
        {[42, 84, 126].map((x, k) => (
          <g key={x}>
            <path d={loop(x, 54, 14, 30)} fill="none" stroke={k === 1 ? C.mid : C.soft} strokeWidth="4" />
            <circle cx={x} cy="20" r="3.4" fill={C.hay} />
            <rect x={x - 9} y="78" width="18" height="13" rx="4" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.5" />
            <circle cx={x} cy="84.5" r="2" fill={k === 1 ? C.hay : C.mid} />
          </g>
        ))}
      </>
    );
  },
  neckband: () => {
    // One open strap, an arc of 290°, with holes at equal angles, a buckle and the sensor box underneath.
    const cx = 84, cy = 50, R = 34;
    const at = (deg: number, r = R): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180) * 0.94];
    const strap = "M" + Array.from({ length: 59 }, (_, k) => at(-55 + k * 5).map(f).join(" ")).join(" L");
    const [bx, by] = at(-55);
    return (
      <>
        <path d={strap} fill="none" stroke={C.pale} strokeWidth="11" strokeLinecap="round" />
        <path d={strap} fill="none" stroke={C.mid} strokeWidth="1.4" strokeDasharray="3 4" />
        {[200, 212, 224].map((a) => {
          const [x, y] = at(a);
          return <circle key={a} cx={f(x)} cy={f(y)} r="1.8" fill={C.ink} />;
        })}
        <rect x={f(bx - 8)} y={f(by - 7)} width="16" height="14" rx="3" fill="none" stroke={C.hay} strokeWidth="2.4" />
        <rect x="68" y="74" width="32" height="20" rx="6" fill="var(--art-paper)" stroke={C.ink} strokeWidth="1.7" />
        <path d="M74 84 h5 l3 -5 l4 9 l3 -4 h5" fill="none" stroke={C.bad} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      </>
    );
  },
};

export default function EmptyArt({ kind }: { kind: ArtKind }) {
  return (
    <svg className="adm-art" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" focusable="false">
      {scenes[kind]()}
    </svg>
  );
}
