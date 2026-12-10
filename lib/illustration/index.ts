/**
 * Procedural illustration maths for the CowSync public site.
 *
 * Every drawing is computed, never hand-drawn or stock:
 * - a deterministic hash seeds every particle, so output is stable between builds;
 * - Gaussian hills make a terrain field, and marching squares turn it into contour lines;
 * - a superformula-style curve draws fences, and the golden-angle spiral places the herd;
 * - dairy maths draws the data (a Gaussian PQRST heartbeat, Wood's lactation curve).
 *
 * These are pure functions. Call them from Server Components so the SVG is built on the
 * server and the browser downloads no extra JavaScript.
 */

export type Pt = [number, number];
export type Hill = [cx: number, cy: number, amp: number, sigma: number];

/** Deterministic hash in [0, 1). */
export function hrand(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Format a coordinate with at most one decimal, trimming trailing zeros. */
export const f1 = (v: number): string => {
  const s = (Math.round(v * 10) / 10).toString();
  return s === "-0" ? "0" : s;
};

const pathOf = (pts: Pt[]) => "M" + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L");

// ---------- terrain field + marching squares ----------
export function terrain(hills: Hill[], wave = 0.12) {
  return (x: number, y: number) => {
    let v = 0;
    for (const [cx, cy, a, s] of hills) v += a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
    return v + wave * Math.sin(x / 173 + y / 241) * Math.cos(y / 197 - x / 389);
  };
}

function chain(segs: [Pt, Pt][]): Pt[][] {
  const key = (p: Pt) => `${Math.round(p[0] * 10)},${Math.round(p[1] * 10)}`;
  const ends = new Map<string, number[]>();
  segs.forEach(([a, b], i) => {
    for (const p of [a, b]) {
      const k = key(p);
      const list = ends.get(k);
      if (list) list.push(i);
      else ends.set(k, [i]);
    }
  });
  const used = new Array(segs.length).fill(false);
  const lines: Pt[][] = [];
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const line: Pt[] = [segs[i][0], segs[i][1]];
    for (const forward of [true, false]) {
      for (;;) {
        const tip = forward ? line[line.length - 1] : line[0];
        const next = (ends.get(key(tip)) || []).find((j) => !used[j]);
        if (next === undefined) break;
        used[next] = true;
        const [a, b] = segs[next];
        const p = key(a) === key(tip) ? b : a;
        if (forward) line.push(p);
        else line.unshift(p);
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Contour lines of field f over a w x h box, one SVG path per level. */
export function contours(f: (x: number, y: number) => number, w: number, h: number, levels: number[], step = 18) {
  const nx = Math.floor(w / step) + 2;
  const ny = Math.floor(h / step) + 2;
  const g: number[][] = [];
  for (let j = 0; j < ny; j++) {
    const row: number[] = [];
    for (let i = 0; i < nx; i++) row.push(f(i * step, j * step));
    g.push(row);
  }
  return levels.map((lv) => {
    const segs: [Pt, Pt][] = [];
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const v = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
        const pts: Pt[] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const cross: Pt[] = [];
        for (let k = 0; k < 4; k++) {
          const a = v[k];
          const b = v[(k + 1) % 4];
          if (a < lv !== b < lv) {
            const t = (lv - a) / (b - a);
            const [x0, y0] = pts[k];
            const [x1, y1] = pts[(k + 1) % 4];
            cross.push([(x0 + (x1 - x0) * t) * step, (y0 + (y1 - y0) * t) * step]);
          }
        }
        if (cross.length === 2) segs.push([cross[0], cross[1]]);
        else if (cross.length === 4) segs.push([cross[0], cross[1]], [cross[2], cross[3]]);
      }
    }
    const d = chain(segs).filter((ln) => ln.length > 3).map(pathOf).join("");
    return { level: lv, d };
  });
}

export const levels = (n: number, start = 0.08, gap = 0.09) => Array.from({ length: n }, (_, k) => start + gap * k);

// ---------- fence, herd, rings ----------
export function fencePts(cx: number, cy: number, R: number, n = 96, seed = 1): Pt[] {
  const a1 = 0.1 + 0.05 * hrand(seed, 1);
  const a2 = 0.06 + 0.04 * hrand(seed, 2);
  const p = 6.28 * hrand(seed, 3);
  return Array.from({ length: n }, (_, k) => {
    const t = (2 * Math.PI * k) / n;
    const m = 1 + a1 * Math.sin(3 * t + p) + a2 * Math.cos(5 * t);
    return [cx + R * m * Math.cos(t), cy + 0.78 * R * m * Math.sin(t)] as Pt;
  });
}

export const fencePath = (cx: number, cy: number, R: number, seed = 1) => pathOf(fencePts(cx, cy, R, 96, seed)) + "Z";

/** A wide, flat fence (used by the intro). */
export function wideFence(cx: number, cy: number, rx: number, ry: number, n = 120) {
  const pts: Pt[] = Array.from({ length: n }, (_, k) => {
    const t = (2 * Math.PI * k) / n;
    const m = 1 + 0.08 * Math.sin(3 * t + 1.3) + 0.05 * Math.cos(5 * t);
    return [cx + rx * m * Math.cos(t), cy + ry * m * Math.sin(t)];
  });
  return pathOf(pts) + "Z";
}

/** Golden-angle (sunflower) spiral: evenly spread herd positions. */
export function phyllo(cx: number, cy: number, n: number, c: number, squash = 0.78): Pt[] {
  const ga = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, k) => [
    cx + c * Math.sqrt(k + 0.5) * Math.cos(k * ga),
    cy + squash * c * Math.sqrt(k + 0.5) * Math.sin(k * ga),
  ]);
}

export type Dot = { x: number; y: number; r: number };
export const herd = (cx: number, cy: number, n: number, c: number, r = 3.2): Dot[] =>
  phyllo(cx, cy, n, c).map(([x, y], k) => ({ x, y, r: r + 1.2 * hrand(k, 9) }));

/** Tick ring: returns the tick path and optional node positions. */
export function dial(cx: number, cy: number, r: number, ticks = 120, major = 10, nodes = 0) {
  let d = "";
  for (let k = 0; k < ticks; k++) {
    const a = (2 * Math.PI * k) / ticks;
    const L = k % major === 0 ? 10 : 4;
    d += `M${f1(cx + r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}L${f1(cx + (r - L) * Math.cos(a))} ${f1(cy + (r - L) * Math.sin(a))}`;
  }
  const dots: Dot[] = Array.from({ length: nodes }, (_, k) => {
    const a = 2 * Math.PI * hrand(k, 4);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), r: 3 + 2 * hrand(k, 5) };
  });
  return { d, dots };
}

export type Spark = { left: number; size: number; dur: number; delay: number; color: string };
export const sparks = (n = 28, seed = 0): Spark[] =>
  Array.from({ length: n }, (_, i) => {
    const dur = 18 + hrand(i, 1) * 26;
    return { left: hrand(i, 3 + seed) * 100, size: 2 + hrand(i, 4) * 3, dur, delay: -hrand(i, 2) * dur, color: i % 2 ? "#FFE7B8" : "#FFFFFF" };
  });

// ---------- data maths ----------
const PQRST: [number, number, number][] = [
  [0.16, 0.11, 0.028],
  [0.3, -0.14, 0.01],
  [0.33, 1.0, 0.011],
  [0.36, -0.28, 0.012],
  [0.55, 0.26, 0.045],
];
const beatAt = (u: number) => PQRST.reduce((s, [m, a, sd]) => s + a * Math.exp(-((u - m) ** 2) / (2 * sd * sd)), 0);

/** Heartbeat as a sum of Gaussians (P, Q, R, S, T waves) per beat. */
export function ecg(w: number, h: number, beats = 3, base?: number, amp?: number) {
  const b = base ?? h * 0.62;
  const A = amp ?? h * 0.55;
  const pts: Pt[] = [];
  for (let k = 0; k <= w; k += 2) pts.push([k, b - beatAt(((k / w) * beats) % 1) * A]);
  return pathOf(pts);
}

/** Heartbeat for the intro: flat through the logo, beats either side. */
export function introBeat(w: number, cx: number, base: number, amp: number, beats: number) {
  const ph = (((0.33 - ((cx - 360) / w) * beats) % 1) + 1) % 1;
  const pts: Pt[] = [];
  for (let x = 0; x <= w; x += 3) {
    const u = ((x / w) * beats + ph) % 1;
    const d = Math.abs(x - cx);
    const env = d < 90 ? 0 : Math.min(1, (d - 90) / 120) * (0.35 + 0.65 * Math.exp(-(((d - 330) / 140) ** 2)));
    pts.push([x, base - beatAt(u) * amp * env]);
  }
  return pathOf(pts);
}

/** Wood's lactation curve y = a t^b e^(-ct): litres per day at day t. */
export const wood = (a = 15.0, b = 0.21, c = 0.0032, days = 305) =>
  Array.from({ length: days }, (_, i) => {
    const t = i + 1;
    return [t, a * t ** b * Math.exp(-c * t)] as Pt;
  });

export function circadian(w: number, h: number, mean = 38.6, amp = 0.35) {
  const lo = mean - 0.6;
  const hi = mean + 0.6;
  const pts: Pt[] = [];
  for (let k = 0; k <= w; k += 3) {
    const v = mean + amp * Math.sin(2 * Math.PI * (k / w) - 1.2) + 0.05 * Math.sin(k / 3.1);
    pts.push([k, h - ((v - lo) / (hi - lo)) * h]);
  }
  return pathOf(pts);
}

export function underline(w: number, h = 14, waves = 2.5) {
  const pts: Pt[] = [];
  for (let x = 0; x <= w; x += 4) pts.push([x, h / 2 + (h / 2 - 2) * Math.sin((2 * Math.PI * waves * x) / w) * (0.4 + 0.6 * Math.sin((Math.PI * x) / w))]);
  return pathOf(pts);
}

/** Hash-seeded random walk, scaled to a w x h sparkline. */
export function walk(k: number, n = 24, w = 150, h = 34) {
  let v = 0;
  const vals: number[] = [];
  for (let i = 0; i < n; i++) {
    v += hrand(i, k) - 0.38;
    vals.push(v);
  }
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  return pathOf(vals.map((p, i) => [(i * w) / (n - 1), h - 3 - ((p - lo) / (hi - lo + 1e-9)) * (h - 6)]));
}

/** Hills alternating down the page margins, so every section sits on the same land. */
export function fieldHills(w: number, h: number, seed = 1, every = 620, margin = 150): Hill[] {
  const hills: Hill[] = [];
  const n = Math.floor(h / every) + 2;
  for (let k = 0; k < n; k++) {
    const x = k % 2 === 0 ? margin + 60 * hrand(k, seed) : w - margin - 60 * hrand(k, seed + 1);
    const y = k * every + every * (0.3 + 0.4 * hrand(k, seed + 2));
    hills.push([x, y, 0.9 + 0.3 * hrand(k, seed + 3), 150 + 60 * hrand(k, seed + 4)]);
  }
  hills.push([w / 2, h + 300, 1.0, 420]);
  return hills;
}
