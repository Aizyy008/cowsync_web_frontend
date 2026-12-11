/**
 * Empty and error states for the admin console. Every scene is computed (seeded hash, sine, Gaussian,
 * golden angle, Wood's lactation curve), so each page has its own drawing and nothing is reused.
 */
import type { ReactElement } from "react";

export type ArtKind =
  | "users" | "farms" | "shops" | "medicines" | "vets" | "plans" | "devices" | "blog" | "support"
  | "audit" | "search" | "notifications" | "error" | "offline" | "reports" | "letter" | "blocked";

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
};

export default function EmptyArt({ kind }: { kind: ArtKind }) {
  return (
    <svg className="adm-art" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" focusable="false">
      {scenes[kind]()}
    </svg>
  );
}
