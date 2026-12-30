/**
 * Drawings for the How it works page. Everything is computed (seeded hash, golden-angle
 * scatter, sine paths, Gaussian heartbeats, Wood's lactation curve), never hand-drawn,
 * so it matches the rest of the public site. Server Components only: the browser gets plain SVG.
 */
import { circadian, ecg, f1, hrand, levels, phyllo, wood } from "@/lib/illustration";
import { ContourLines, Dial } from "../art";
import { Icon } from "../Icon";
import { tk } from "@/lib/i18n";
import { getLang, getT } from "@/lib/i18n/server";

const HAY = "#E8B45A";
const MINT = "#7FD1AE";
const CORAL = "#F08A7E";
const CREAM = "#F3E3C3";
const MUT = "#93B0A3";
const HAIR = "rgba(214,240,226,.14)";

/** Width of the page content (the 12-column grid), so the diagram lines up with the tiles. */
const W = 1184;

/** Five-point star from polar maths: radius alternates outer, inner. */
function star(cx: number, cy: number, R: number, r = R * 0.45) {
  let d = "";
  for (let k = 0; k < 10; k++) {
    const a = (-90 + 36 * k) * (Math.PI / 180);
    const rr = k % 2 ? r : R;
    d += `${k ? "L" : "M"}${f1(cx + rr * Math.cos(a))} ${f1(cy + rr * Math.sin(a))}`;
  }
  return d + "Z";
}

/** Points on a gentle sine across a width, for status tracks and rails. */
const sineY = (x: number, w: number, base: number, amp: number, waves = 1, ph = -0.6) => base + amp * Math.sin((2 * Math.PI * x * waves) / w + ph);

// ---------------------------------------------------------------- two loops: a lemniscate
// Lemniscate of Bernoulli: x = a cos t / (1 + sin²t), y = a sin t cos t / (1 + sin²t).
// Left lobe is herd care (collar, CowSync, farmer). Right lobe is the marketplace
// (shop owner, CowSync, customer). CowSync sits where the two loops cross, and they
// share nothing else: collar data never reaches shops or customers.

const lem = (t: number, a: number): [number, number] => {
  const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s;
  return [(a * c) / d, (a * s * c) / d];
};

type Node = { t: number; n: number; title: string; sub: string; icon: string; tone: string };
export const HERD_LOOP: Node[] = [
  { t: (5 * Math.PI) / 4, n: 1, title: tk("Collar reads the cow"), sub: tk("Vitals and GPS every 5 s"), icon: "cow", tone: MINT },
  { t: (3 * Math.PI) / 4, n: 2, title: tk("Farmer is alerted"), sub: tk("In the app and on the web"), icon: "bell", tone: MINT },
  { t: Math.PI, n: 3, title: tk("Farmer acts early"), sub: tk("Vet, medicine or fence"), icon: "steth", tone: MINT },
];
export const MARKET_LOOP: Node[] = [
  { t: -Math.PI / 4, n: 1, title: tk("Shop lists products"), sub: tk("Price, stock, discount codes"), icon: "store", tone: HAY },
  { t: 0, n: 2, title: tk("Customer orders"), sub: tk("Pays by card or cash"), icon: "cart", tone: HAY },
  { t: Math.PI / 4, n: 3, title: tk("Shop delivers"), sub: tk("Customer tracks and rates"), icon: "star", tone: HAY },
];

function lobePath(a: number, t0: number, t1: number, map: (p: [number, number]) => [number, number]) {
  let d = "";
  for (let k = 0; k <= 120; k++) {
    const [x, y] = map(lem(t0 + ((t1 - t0) * k) / 120, a));
    d += `${k ? "L" : "M"}${f1(x)} ${f1(y)}`;
  }
  return d;
}

function NodeDot({ x, y, o }: { x: number; y: number; o: Node }) {
  return (
    <g>
      <circle cx={f1(x)} cy={f1(y)} r={19} fill="#022C20" stroke={o.tone} strokeWidth={2} />
      <text x={f1(x)} y={f1(y + 5)} textAnchor="middle" fontSize={14} fontWeight={800} fill={o.tone} className="svg-display">{o.n}</text>
    </g>
  );
}

function NodeCard({ x, y, o, w = 216 }: { x: number; y: number; o: Node; w?: number }) {
  const tr = getT();
  return (
    <g>
      <rect x={f1(x - w / 2)} y={f1(y)} width={w} height={56} rx={14} fill="#032A1F" stroke="rgba(214,240,226,.16)" />
      <g transform={`translate(${f1(x - w / 2 + 14)} ${f1(y + 17)})`} color={o.tone}><Icon name={o.icon} size={22} /></g>
      <text x={f1(x - w / 2 + 46)} y={f1(y + 24)} fontSize={14} fontWeight={800} fill="#fff" className="svg-display">{tr(o.title)}</text>
      <text x={f1(x - w / 2 + 46)} y={f1(y + 42)} fontSize={12} fill={MUT}>{tr(o.sub)}</text>
    </g>
  );
}

function Hub({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 12} fill="none" stroke="rgba(214,240,226,.18)" strokeDasharray="2 5" />
      <circle cx={cx} cy={cy} r={r} fill="#04392A" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} />
      <image href="/brand/logo.svg" x={cx - r * 0.62} y={cy - r * 0.62} width={r * 1.24} height={r * 1.24} />
    </g>
  );
}

/** Wide layout (laptop and up): lobes left and right, cards outside the curve. */
export function SystemWide() {
  const tr = getT();
  const H = 500, cx = W / 2, cy = 250, a = 430;
  const map = ([x, y]: [number, number]): [number, number] => [cx + x, cy + y];
  const card = (o: Node) => {
    const [x, y] = map(lem(o.t, a));
    const far = Math.abs(Math.cos(o.t)) > 0.99;
    const up = y < cy;
    return { x, y, cx: far ? x : x, cy: far ? y + 30 : up ? y - 82 : y + 26 };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="sys-wide" role="img" aria-labelledby="sys-t">
      <title id="sys-t">{tr("Two loops meet at CowSync. Herd care: the collar reads the cow, the farmer is alerted and acts. Marketplace: the shop lists products, the customer orders, the shop delivers. Collar data never goes to shops or customers.")}</title>
      <path className="mdraw" pathLength={1} d={lobePath(a, Math.PI / 2, (3 * Math.PI) / 2, map)} fill="rgba(127,209,174,.05)" stroke="rgba(127,209,174,.28)" strokeWidth={2} />
      <path className="flow3" d={lobePath(a, Math.PI / 2, (3 * Math.PI) / 2, map)} fill="none" stroke={MINT} strokeWidth={2.5} strokeLinecap="round" />
      <path className="mdraw" pathLength={1} d={lobePath(a, -Math.PI / 2, Math.PI / 2, map)} fill="rgba(232,180,90,.05)" stroke="rgba(232,180,90,.28)" strokeWidth={2} />
      <path className="flow3" d={lobePath(a, -Math.PI / 2, Math.PI / 2, map)} fill="none" stroke={HAY} strokeWidth={2.5} strokeLinecap="round" />
      <text x={cx - 250} y={cy - 6} textAnchor="middle" fontSize={22} fontWeight={800} fill="#fff" className="svg-display">{tr("Herd care")}</text>
      <text x={cx - 250} y={cy + 16} textAnchor="middle" fontSize={13} fill={MINT}>{tr("Farmers and their cows")}</text>
      <text x={cx + 250} y={cy - 6} textAnchor="middle" fontSize={22} fontWeight={800} fill="#fff" className="svg-display">{tr("Marketplace")}</text>
      <text x={cx + 250} y={cy + 16} textAnchor="middle" fontSize={13} fill={HAY}>{tr("Dairy shops and customers")}</text>
      {[...HERD_LOOP, ...MARKET_LOOP].map((o, k) => {
        const c = card(o);
        return (
          <g key={o.title}>
            <g className="mfade" style={{ "--gi": k } as React.CSSProperties}><NodeCard x={c.cx} y={c.cy} o={o} /></g>
            <g className="mpop" style={{ "--gi": k } as React.CSSProperties}><NodeDot x={c.x} y={c.y} o={o} /></g>
          </g>
        );
      })}
      <Hub cx={cx} cy={cy} r={40} />
      <text x={cx} y={cy + 74} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fff" className="svg-display">CowSync</text>
    </svg>
  );
}

/** Phones: the same figure eight standing up, numbered; the steps are listed under it. */
export function SystemTall() {
  const tr = getT();
  const Wt = 360, H = 640, cx = 180, cy = 320, a = 290;
  const map = ([x, y]: [number, number]): [number, number] => [cx + y, cy + x]; // herd lobe on top
  return (
    <svg viewBox={`0 0 ${Wt} ${H}`} width="100%" className="sys-tall" role="img" aria-labelledby="sys-t2">
      <title id="sys-t2">{tr("Two loops meet at CowSync. Herd care on top for farmers and their cows, the marketplace below for dairy shops and customers.")}</title>
      <path className="mdraw" pathLength={1} d={lobePath(a, Math.PI / 2, (3 * Math.PI) / 2, map)} fill="rgba(127,209,174,.05)" stroke="rgba(127,209,174,.28)" strokeWidth={2} />
      <path className="flow3" d={lobePath(a, Math.PI / 2, (3 * Math.PI) / 2, map)} fill="none" stroke={MINT} strokeWidth={2.5} strokeLinecap="round" />
      <path className="mdraw" pathLength={1} d={lobePath(a, -Math.PI / 2, Math.PI / 2, map)} fill="rgba(232,180,90,.05)" stroke="rgba(232,180,90,.28)" strokeWidth={2} />
      <path className="flow3" d={lobePath(a, -Math.PI / 2, Math.PI / 2, map)} fill="none" stroke={HAY} strokeWidth={2.5} strokeLinecap="round" />
      <text x={cx} y={cy - 170} textAnchor="middle" fontSize={18} fontWeight={800} fill="#fff" className="svg-display">{tr("Herd care")}</text>
      <text x={cx} y={cy + 180} textAnchor="middle" fontSize={18} fontWeight={800} fill="#fff" className="svg-display">{tr("Marketplace")}</text>
      {[...HERD_LOOP, ...MARKET_LOOP].map((o, k) => {
        const [x, y] = map(lem(o.t, a));
        return <g key={o.title} className="mpop" style={{ "--gi": k } as React.CSSProperties}><NodeDot x={x} y={y} o={o} /></g>;
      })}
      <Hub cx={cx} cy={cy} r={34} />
    </svg>
  );
}

// ---------------------------------------------------------------- step art (240 x 130)

const box = { viewBox: "0 0 240 130", width: "100%", "aria-hidden": true } as const;

export function ArtPin() {
  return (
    <svg {...box}>
      <ContourLines w={240} h={130} hills={[[120, 78, 1.1, 52], [30, 16, 0.6, 44], [214, 120, 0.6, 40]]} levels={levels(11, 0.1, 0.1)} step={8} strong="rgba(214,240,226,.20)" weak="rgba(214,240,226,.08)" every={3} />
      <path d="M120 70c-12-14-18-22-18-31a18 18 0 0 1 36 0c0 9-6 17-18 31z" fill={HAY} />
      <circle cx={120} cy={39} r={6} fill="#022C20" />
      <ellipse cx={120} cy={76} rx={16} ry={4} fill="rgba(232,180,90,.25)" />
      <text x={12} y={122} fontSize={10} fill={MUT}>33.68° N, 73.05° E</text>
    </svg>
  );
}

export function ArtCollars() {
  const tr = getT();
  // A collar seen from the front: an ellipse band, a sensor pod, signal arcs rising from it.
  return (
    <svg {...box}>
      <ellipse cx={100} cy={82} rx={70} ry={22} fill="none" stroke="rgba(243,227,195,.35)" strokeWidth={10} />
      <ellipse cx={100} cy={82} rx={70} ry={22} fill="none" stroke={CREAM} strokeWidth={1.5} strokeDasharray="1 5" />
      <rect x={84} y={90} width={32} height={24} rx={7} fill={HAY} />
      <circle cx={100} cy={102} r={4} fill="#022C20" />
      {[16, 30, 44].map((r, k) => (
        <path key={r} d={`M${100 - r} ${84 - r * 0.6}A${r} ${r} 0 0 1 ${100 + r} ${84 - r * 0.6}`} transform="translate(0 -20)" fill="none" stroke={MINT} strokeWidth={2} strokeLinecap="round" opacity={1 - k * 0.28} />
      ))}
      <rect x={176} y={14} width={58} height={22} rx={11} fill="#032A1F" stroke="rgba(232,180,90,.4)" />
      <text x={205} y={29} textAnchor="middle" fontSize={10} fontWeight={700} fill={HAY}>CS-0117</text>
      <text x={205} y={60} textAnchor="middle" fontSize={10} fill={MUT}>{tr("Linked")}</text>
      <circle cx={205} cy={74} r={4} fill={MINT} />
    </svg>
  );
}

export function ArtVitals() {
  return (
    <svg {...box}>
      <path d={circadian(240, 40)} transform="translate(0 84)" fill="none" stroke="rgba(232,180,90,.55)" strokeWidth={1.5} strokeDasharray="2 4" />
      <path className="mdraw" pathLength={1} d={ecg(240, 80, 2.4, 60, 46)} fill="none" stroke="rgba(127,209,174,.25)" strokeWidth={2} />
      <path className="ecg3" d={ecg(240, 80, 2.4, 60, 46)} fill="none" stroke={MINT} strokeWidth={2} style={{ strokeDasharray: 700 }} />
      <text x={6} y={14} fontSize={11} fontWeight={700} fill="#fff">72 bpm</text>
      <text x={234} y={14} textAnchor="end" fontSize={11} fontWeight={700} fill={HAY}>38.6°C</text>
    </svg>
  );
}

export function ArtSeverity() {
  const tr = getT();
  const seg: [string, string][] = [[tk("Low"), MINT], [tk("Moderate"), HAY], [tk("High"), CORAL]];
  return (
    <svg {...box}>
      {seg.map(([t, c], k) => (
        <g key={t}>
          <rect x={12 + k * 74} y={62} width={68} height={12} rx={6} fill={c} opacity={k === 1 ? 1 : 0.35} />
          <text x={46 + k * 74} y={94} textAnchor="middle" fontSize={11} fontWeight={k === 1 ? 700 : 500} fill={k === 1 ? "#fff" : MUT}>{tr(t)}</text>
        </g>
      ))}
      <path d="M120 40l8 14h-16z" fill={HAY} />
      <rect x={60} y={10} width={120} height={24} rx={12} fill="#3A2A0C" stroke="rgba(232,180,90,.5)" />
      <text x={120} y={26} textAnchor="middle" fontSize={11} fontWeight={700} fill="#FBE3B0">{tr("Abnormal vitals")}</text>
    </svg>
  );
}

export function ArtCare() {
  const tr = getT();
  const data = wood();
  const X = (t: number) => 8 + (140 * (t - 1)) / 304;
  const Y = (v: number) => 118 - (v / 40) * 100;
  const curve = "M" + data.filter((_, i) => i % 6 === 0).map(([t, v]) => `${f1(X(t))} ${f1(Y(v))}`).join("L");
  const vet: [number, number] = [198, 70];
  const vets = phyllo(vet[0], vet[1], 6, 11, 0.8).slice(1);
  return (
    <svg {...box}>
      <path className="mdraw" pathLength={1} d={curve} fill="none" stroke={MINT} strokeWidth={2} />
      {data.filter((_, i) => i % 38 === 8).map(([t, v]) => <circle key={t} cx={f1(X(t))} cy={f1(Y(v * (0.93 + 0.14 * hrand(t, 7))))} r={2.8} fill={HAY} />)}
      <text x={8} y={14} fontSize={10} fill={MUT}>{tr("Milk vs expected")}</text>
      {[14, 26, 38].map((r) => <circle key={r} cx={vet[0]} cy={vet[1]} r={r} fill="none" stroke="rgba(214,240,226,.14)" strokeDasharray="2 4" />)}
      {vets.map(([x, y], k) => <path key={k} d={`M${f1(x - 4)} ${f1(y)}h8M${f1(x)} ${f1(y - 4)}v8`} stroke={k === 0 ? CORAL : "rgba(240,138,126,.5)"} strokeWidth={2.2} strokeLinecap="round" />)}
      <circle cx={vet[0]} cy={vet[1]} r={5} fill={MINT} />
      <text x={198} y={124} textAnchor="middle" fontSize={10} fill={MUT}>{tr("Vets nearby")}</text>
    </svg>
  );
}

export function ArtShopOpen() {
  const tr = getT();
  // Opening hours as an arc on a 24-hour dial: 6:00 to 22:00.
  const cx = 70, cy = 65, r = 44;
  const at = (h: number) => ((h / 24) * 360 - 90) * (Math.PI / 180);
  const p = (h: number) => `${f1(cx + r * Math.cos(at(h)))} ${f1(cy + r * Math.sin(at(h)))}`;
  return (
    <svg {...box}>
      <Dial cx={cx} cy={cy} r={r} ticks={48} major={6} color="rgba(214,240,226,.28)" />
      <path d={`M${p(6)}A${r} ${r} 0 1 1 ${p(22)}`} fill="none" stroke={MINT} strokeWidth={4} strokeLinecap="round" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff" className="svg-display">{tr("6 to 10")}</text>
      <rect x={136} y={34} width={88} height={26} rx={13} fill="rgba(127,209,174,.16)" stroke="rgba(127,209,174,.5)" />
      <circle cx={152} cy={47} r={4} fill={MINT} />
      <text x={190} y={51} textAnchor="middle" fontSize={11} fontWeight={700} fill="#CFF3E2">{tr("Open now")}</text>
      <rect x={136} y={70} width={88} height={26} rx={13} fill="none" stroke="rgba(214,240,226,.2)" />
      <text x={180} y={87} textAnchor="middle" fontSize={11} fill={MUT}>{tr("Closed")}</text>
    </svg>
  );
}

export function ArtProducts() {
  const tr = getT();
  const items = [tk("Fresh milk"), tk("Yoghurt"), tk("Desi ghee"), tk("Butter")];
  return (
    <svg {...box}>
      {items.map((t, k) => {
        const x = 8 + (k % 2) * 116, y = 24 + Math.floor(k / 2) * 54;
        return (
          <g key={t}>
            <rect x={x} y={y} width={108} height={46} rx={12} fill="#04392A" stroke={HAIR} />
            <circle cx={x + 20} cy={y + 24} r={10} fill="rgba(232,180,90,.18)" />
            <circle cx={x + 20} cy={y + 24} r={4} fill={k === 0 ? MINT : CREAM} />
            <text x={x + 36} y={y + 22} fontSize={11} fontWeight={700} fill="#fff">{tr(t)}</text>
            <text x={x + 36} y={y + 37} fontSize={10} fill={MUT}>{k === 2 ? tr("Out of stock") : tr("In stock")}</text>
          </g>
        );
      })}
      <g transform="rotate(-6 200 12)">
        <rect x={170} y={2} width={62} height={20} rx={10} fill={HAY} />
        <text x={201} y={16} textAnchor="middle" fontSize={11} fontWeight={800} fill="#1E1405">{tr("10% off")}</text>
      </g>
    </svg>
  );
}

const STATUSES = [tk("Pending"), tk("Processing"), tk("Shipped"), tk("Delivered"), tk("Completed")];

/** Order status nodes on one sine; `at` is the current step. */
export function ArtTrack({ at = 2, stars = false }: { at?: number; stars?: boolean }) {
  const tr = getT();
  const n = STATUSES.length;
  const xs = STATUSES.map((_, k) => 20 + (k * 200) / (n - 1));
  const y = (x: number) => sineY(x, 240, stars ? 44 : 60, 12, 1, -0.4);
  let d = "M";
  for (let x = 20; x <= 220; x += 4) d += `${x === 20 ? "" : "L"}${x} ${f1(y(x))}`;
  return (
    <svg {...box}>
      <path d={d} fill="none" stroke="rgba(214,240,226,.25)" strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" />
      {xs.map((x, k) => (
        <g key={k} className="mpop" style={{ "--gi": k } as React.CSSProperties}>
          {k === at && <circle className="pulse3" cx={x} cy={f1(y(x))} r={8} fill="none" stroke={HAY} strokeWidth={2} />}
          <circle cx={x} cy={f1(y(x))} r={k === at ? 7 : 5} fill={k < at ? MINT : k === at ? HAY : "#032A1F"} stroke={k > at ? "rgba(214,240,226,.35)" : "none"} strokeWidth={1.5} />
          {(k === 0 || k === at || (k === n - 1 && at < n - 2)) && <text x={x} y={f1(y(x) + 24)} textAnchor="middle" fontSize={10} fontWeight={k === at ? 700 : 500} fill={k === at ? "#fff" : MUT}>{tr(STATUSES[k])}</text>}
        </g>
      ))}
      {stars && [0, 1, 2, 3, 4].map((k) => <path key={k} d={star(80 + k * 20, 108, 8)} fill={k < 4 ? HAY : "none"} stroke={HAY} strokeWidth={1.2} />)}
    </svg>
  );
}

export function ArtLedger() {
  // Month initials mean nothing in Urdu script; month numbers read the same in both.
  // const months = ["J", "F", "M", "A", "M", "J"];
  const months = getLang() === "ur" ? ["1", "2", "3", "4", "5", "6"] : ["J", "F", "M", "A", "M", "J"];
  return (
    <svg {...box}>
      {[20, 50, 80, 110].map((y) => <path key={y} d={`M8 ${y}H232`} stroke="rgba(214,240,226,.07)" />)}
      {months.map((m, k) => {
        const s = 40 + 60 * hrand(k, 3), p = 24 + 44 * hrand(k, 5);
        const x = 18 + k * 36;
        return (
          <g key={k}>
            <rect className="mgrow" style={{ "--gi": k } as React.CSSProperties} x={x} y={f1(110 - s)} width={11} height={f1(s)} rx={3} fill={MINT} />
            <rect className="mgrow" style={{ "--gi": k + 1 } as React.CSSProperties} x={x + 13} y={f1(110 - p)} width={11} height={f1(p)} rx={3} fill="rgba(232,180,90,.7)" />
            <text x={x + 12} y={124} textAnchor="middle" fontSize={9} fill={MUT}>{m}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function ArtNearby() {
  const tr = getT();
  const me: [number, number] = [120, 66];
  const shops = phyllo(me[0], me[1], 10, 15, 0.62).slice(1);
  const near = shops[1];
  return (
    <svg {...box}>
      {[24, 44, 64].map((r) => <ellipse key={r} cx={me[0]} cy={me[1]} rx={r * 1.5} ry={r * 0.95} fill="none" stroke="rgba(214,240,226,.12)" strokeDasharray="2 4" />)}
      <path d={`M${me[0]} ${me[1]}L${f1(near[0])} ${f1(near[1])}`} stroke={HAY} strokeWidth={1.5} strokeDasharray="3 3" />
      {shops.map(([x, y], k) => <rect key={k} x={f1(x - 5)} y={f1(y - 5)} width={10} height={10} rx={3} fill={k === 1 ? HAY : "rgba(243,227,195,.55)"} />)}
      <circle className="pulse3" cx={me[0]} cy={me[1]} r={7} fill="none" stroke={MINT} strokeWidth={2} />
      <circle cx={me[0]} cy={me[1]} r={5.5} fill={MINT} />
      <text x={8} y={122} fontSize={10} fill={MUT}>{tr("Shops near you, closest first")}</text>
    </svg>
  );
}

export function ArtCart() {
  const tr = getT();
  const rows: [string, string][] = [[tk("Fresh milk"), "× 2"], [tk("Yoghurt"), "× 1"], [tk("Desi ghee"), "× 1"]];
  return (
    <svg {...box}>
      {rows.map(([t, q], k) => (
        <g key={t}>
          <rect x={8} y={8 + k * 30} width={150} height={24} rx={8} fill="#04392A" stroke={HAIR} />
          <circle cx={22} cy={20 + k * 30} r={4} fill={CREAM} />
          <text x={34} y={24 + k * 30} fontSize={11} fontWeight={600} fill="#fff">{tr(t)}</text>
          <text x={150} y={24 + k * 30} textAnchor="end" fontSize={11} fill={MUT}>{q}</text>
        </g>
      ))}
      <rect x={8} y={100} width={150} height={24} rx={12} fill="none" stroke={HAY} strokeDasharray="4 3" />
      <text x={83} y={116} textAnchor="middle" fontSize={11} fontWeight={700} fill={HAY}>{tr("Discount code applied")}</text>
      <path d={star(200, 50, 18)} fill="none" stroke="rgba(214,240,226,.35)" strokeWidth={1.2} />
      <path d="M200 92c-10-8-16-13-16-19a8 8 0 0 1 16-2a8 8 0 0 1 16 2c0 6-6 11-16 19z" fill={CORAL} opacity={0.85} />
      <text x={200} y={118} textAnchor="middle" fontSize={10} fill={MUT}>{tr("Wishlist")}</text>
    </svg>
  );
}

export function ArtPay() {
  const tr = getT();
  return (
    <svg {...box}>
      <defs>
        <clipPath id="card-clip"><rect x={8} y={14} width={132} height={86} rx={12} /></clipPath>
      </defs>
      <rect x={8} y={14} width={132} height={86} rx={12} fill="#034733" stroke="rgba(232,180,90,.4)" />
      <g clipPath="url(#card-clip)">
        <ContourLines w={148} h={110} hills={[[110, 30, 1.1, 40], [20, 100, 0.8, 40]]} levels={levels(10, 0.1, 0.1)} step={7} strong="rgba(214,240,226,.22)" weak="rgba(214,240,226,.08)" every={3} />
      </g>
      <rect x={22} y={34} width={22} height={16} rx={3} fill={HAY} />
      <text x={22} y={86} fontSize={11} fontWeight={700} fill="#fff" letterSpacing={2}>•••• 4242</text>
      <text x={74} y={122} textAnchor="middle" fontSize={10} fill={MUT}>{tr("Card, later")}</text>
      {/* <text x={160} y={60} textAnchor="middle" fontSize={12} fontWeight={700} fill={MUT}>{tr("or")}</text>  back when card payment opens */}
      {[0, 1, 2].map((k) => <ellipse key={k} cx={198} cy={84 - k * 9} rx={20} ry={6} fill={k === 2 ? HAY : "rgba(232,180,90,.55)"} stroke="#022C20" />)}
      <text x={198} y={122} textAnchor="middle" fontSize={10} fill={MUT}>{tr("Cash on delivery")}</text>
    </svg>
  );
}

// ---------------------------------------------------------------- role portraits (380 x 260)

const big = { viewBox: "0 0 380 260", width: "100%", "aria-hidden": true } as const;

/** Heartbeat value at phase u (sum of Gaussians for the P, Q, R, S, T waves). */
const beat = (u: number) =>
  ([[0.16, 0.11, 0.028], [0.3, -0.14, 0.01], [0.33, 1.0, 0.011], [0.36, -0.28, 0.012], [0.55, 0.26, 0.045]] as const)
    .reduce((s, [m, a, sd]) => s + a * Math.exp(-((u - m) ** 2) / (2 * sd * sd)), 0);

/** Farmer: one cow's day as a polar chart. Inner ring is body temperature (circadian),
 *  outer ring is the heartbeat, hours run clockwise from midnight at the top. */
export function PortraitFarmer() {
  const tr = getT();
  const cx = 190, cy = 130;
  const pt = (h: number, r: number) => {
    const a = (h / 24) * 2 * Math.PI - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  let temp = "", hr = "";
  for (let k = 0; k <= 240; k++) {
    const h = (k / 240) * 24;
    const [tx, ty] = pt(h, 62 + 10 * Math.sin((2 * Math.PI * h) / 24 - 1.2) + (h > 1.8 && h < 3.2 ? 9 * Math.sin(((h - 1.8) / 1.4) * Math.PI) : 0));
    temp += `${k ? "L" : "M"}${f1(tx)} ${f1(ty)}`;
  }
  for (let k = 0; k <= 720; k++) {
    const h = (k / 720) * 24;
    const [x, y] = pt(h, 86 + 13 * beat((h * 3) % 1));
    hr += `${k ? "L" : "M"}${f1(x)} ${f1(y)}`;
  }
  const fever = pt(2.5, 79);
  return (
    <svg {...big}>
      {Array.from({ length: 24 }, (_, h) => {
        const [x0, y0] = pt(h, 104), [x1, y1] = pt(h, h % 6 ? 107 : 112);
        return <path key={h} d={`M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`} stroke="rgba(214,240,226,.35)" />;
      })}
      {[0, 6, 12, 18].map((h) => {
        const [x, y] = pt(h, 121);
        return <text key={h} x={f1(x)} y={f1(y + 4)} textAnchor="middle" fontSize={10} fill={MUT}>{String(h).padStart(2, "0")}:00</text>;
      })}
      <circle cx={cx} cy={cy} r={62} fill="none" stroke="rgba(214,240,226,.08)" />
      <path className="mdraw" pathLength={1} d={hr + "Z"} fill="none" stroke="rgba(127,209,174,.7)" strokeWidth={1.3} />
      <path className="mdraw" pathLength={1} d={temp + "Z"} fill="rgba(232,180,90,.08)" stroke={HAY} strokeWidth={2} />
      <circle className="pulse3" cx={f1(fever[0])} cy={f1(fever[1])} r={6} fill="none" stroke={CORAL} strokeWidth={2} />
      <circle cx={f1(fever[0])} cy={f1(fever[1])} r={4.5} fill={CORAL} />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fff" className="svg-display">24 h</text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontSize={10} fill={MUT}>{tr("one cow, one day")}</text>
    </svg>
  );
}

/** Shop owner: a year of trade as a polar rose. Each petal is a month:
 *  sales (green) over purchases (hay). */
export function PortraitShop() {
  const cx = 190, cy = 130;
  const wedge = (k: number, r: number, inset = 0.12) => {
    const a0 = ((k + inset) / 12) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1 - inset) / 12) * 2 * Math.PI - Math.PI / 2;
    const p = (a: number, rr: number) => `${f1(cx + rr * Math.cos(a))} ${f1(cy + rr * Math.sin(a))}`;
    return `M${p(a0, 22)}L${p(a0, r)}A${f1(r)} ${f1(r)} 0 0 1 ${p(a1, r)}L${p(a1, 22)}A22 22 0 0 0 ${p(a0, 22)}Z`;
  };
  // const months = "JFMAMJJASOND".split("");
  const months = getLang() === "ur" ? Array.from({ length: 12 }, (_, k) => String(k + 1)) : "JFMAMJJASOND".split("");
  return (
    <svg {...big}>
      {[50, 80, 110].map((r) => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="rgba(214,240,226,.08)" />)}
      {months.map((m, k) => {
        const s = 52 + 58 * (0.35 + 0.65 * Math.sin((Math.PI * (k + 1)) / 13)) * (0.8 + 0.2 * hrand(k, 4));
        const p = 30 + 40 * hrand(k, 8);
        const [lx, ly] = [cx + 122 * Math.cos(((k + 0.5) / 12) * 2 * Math.PI - Math.PI / 2), cy + 122 * Math.sin(((k + 0.5) / 12) * 2 * Math.PI - Math.PI / 2)];
        return (
          <g key={k} className="mgrow-c" style={{ "--gi": k, transformOrigin: `${cx}px ${cy}px` } as React.CSSProperties}>
            <path d={wedge(k, s)} fill={k === 9 ? HAY : "rgba(127,209,174,.55)"} />
            <path d={wedge(k, p, 0.3)} fill="rgba(232,180,90,.55)" />
            <text x={f1(lx)} y={f1(ly + 4)} textAnchor="middle" fontSize={10} fill={MUT}>{m}</text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={20} fill="#032A1F" />
      <g transform={`translate(${cx - 10} ${cy - 10})`} color={HAY}><Icon name="store" size={20} /></g>
    </svg>
  );
}

/** Customer: an order travelling from the shop to the door along the street grid,
 *  as a smooth Catmull-Rom curve through grid corners, with status nodes on the way. */
export function PortraitCustomer() {
  const xs = [20, 72, 118, 176, 230, 268, 322, 360];
  const ys = [24, 70, 118, 160, 204, 240];
  const way: [number, number][] = [[xs[1], ys[4]], [xs[2], ys[4]], [xs[2], ys[2]], [xs[4], ys[2]], [xs[4], ys[1]], [xs[6], ys[1]]];
  let d = `M${way[0][0]} ${way[0][1]}`;
  for (let i = 0; i < way.length - 1; i++) {
    const p0 = way[Math.max(0, i - 1)], p1 = way[i], p2 = way[i + 1], p3 = way[Math.min(way.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${p2[0]} ${p2[1]}`;
  }
  const status = [way[1], way[3], way[4]];
  return (
    <svg {...big}>
      {xs.map((x) => <path key={x} d={`M${x} 0V260`} stroke="rgba(214,240,226,.10)" strokeWidth={x % 3 ? 6 : 10} strokeLinecap="round" />)}
      {ys.map((y) => <path key={y} d={`M0 ${y}H380`} stroke="rgba(214,240,226,.10)" strokeWidth={y % 3 ? 6 : 10} strokeLinecap="round" />)}
      {xs.slice(0, -1).flatMap((x, i) => ys.slice(0, -1).map((y, j) => hrand(i * 7 + j, 5) > 0.45 ? <rect key={`${i}-${j}`} x={x + 8} y={y + 8} width={xs[i + 1] - x - 16} height={ys[j + 1] - y - 16} rx={4} fill="rgba(214,240,226,.04)" /> : null))}
      <path className="mdraw" pathLength={1} d={d} fill="none" stroke="rgba(232,180,90,.3)" strokeWidth={6} strokeLinecap="round" />
      <path className="flow3" d={d} fill="none" stroke={HAY} strokeWidth={2.5} strokeLinecap="round" />
      <rect x={way[0][0] - 12} y={way[0][1] - 12} width={24} height={24} rx={6} fill={HAY} />
      <g transform={`translate(${way[0][0] - 8} ${way[0][1] - 8})`} color="#1E1405"><Icon name="store" size={16} /></g>
      {status.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={5} fill={k < 2 ? MINT : "#022C20"} stroke={MINT} strokeWidth={1.5} />)}
      <circle className="pulse3" cx={way[5][0]} cy={way[5][1]} r={9} fill="none" stroke={MINT} strokeWidth={2} />
      <circle cx={way[5][0]} cy={way[5][1]} r={12} fill={MINT} />
      <path d={`M${way[5][0] - 6} ${way[5][1] + 1}l6-6 6 6v6h-12z`} fill="#022C20" />
    </svg>
  );
}
