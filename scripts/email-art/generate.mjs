/**
 * Email header art, computed (procedural-ui-illustration): a contour field on the brand green plus one domain
 * motif per email. Gmail strips SVG, so each scene is rasterised to PNG and served from /email/*.png.
 *
 *   PLAYWRIGHT_CORE=/path/to/playwright-core CHROME=/usr/bin/google-chrome node scripts/email-art/generate.mjs
 *
 * Output: public/email/<name>.png (1200 x 400, shown at 600 x 200) and the SVG next to this script.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "../../public/email");
const W = 1200, H = 400;
const C = { field: "#022C20", field2: "#034733", line: "214,240,226", hay: "#E7B54A", cream: "#F3E3C3", mint: "#3DD68C", coral: "#F08A7E", deep: "#022C20" };

// ---------- primitives ----------
const h = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const f1 = (n) => Math.round(n * 10) / 10;

/** terrain height: Gaussian hills plus a small sin·cos wave */
function terrain(hills) {
  return (x, y) => {
    let v = 0;
    for (const [cx, cy, a, s] of hills) v += a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
    return v + 0.06 * Math.sin(x / 95) * Math.cos(y / 70);
  };
}

/** marching squares: one path per level, every 4th level drawn stronger */
function contours(hills, { step = 14, n = 13, weak = 0.07, strong = 0.16 } = {}) {
  const t = terrain(hills);
  const cols = Math.ceil(W / step) + 1, rows = Math.ceil(H / step) + 1;
  const g = [];
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j < rows; j++) { g.push([]); for (let i = 0; i < cols; i++) { const v = t(i * step, j * step); g[j].push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); } }
  let out = "";
  for (let k = 1; k <= n; k++) {
    const L = lo + ((hi - lo) * k) / (n + 1);
    let d = "";
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], e = g[j + 1][i];
      const x = i * step, y = j * step;
      const lerp = (p, q) => (L - p) / (q - p);
      const pts = [];
      if ((a < L) !== (b < L)) pts.push([x + step * lerp(a, b), y]);
      if ((b < L) !== (c < L)) pts.push([x + step, y + step * lerp(b, c)]);
      if ((e < L) !== (c < L)) pts.push([x + step * lerp(e, c), y + step]);
      if ((a < L) !== (e < L)) pts.push([x, y + step * lerp(a, e)]);
      if (pts.length >= 2) d += `M${f1(pts[0][0])} ${f1(pts[0][1])}L${f1(pts[1][0])} ${f1(pts[1][1])}`;
      if (pts.length === 4) d += `M${f1(pts[2][0])} ${f1(pts[2][1])}L${f1(pts[3][0])} ${f1(pts[3][1])}`;
    }
    out += `<path d="${d}" fill="none" stroke="rgba(${C.line},${k % 4 === 0 ? strong : weak})" stroke-width="${k % 4 === 0 ? 1.6 : 1.1}"/>`;
  }
  return out;
}

/** dial: ring, ticks every 360/N degrees, longer every k-th, hash-placed nodes */
function dial(cx, cy, r, N, k, alpha, nodes = 0, seed = 1) {
  let d = "";
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, r0 = i % k === 0 ? r - 14 : r - 7;
    d += `M${f1(cx + r0 * Math.cos(a))} ${f1(cy + r0 * Math.sin(a))}L${f1(cx + r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
  }
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(${C.line},${alpha})" stroke-width="1.4"/><path d="${d}" stroke="rgba(${C.line},${alpha * 1.4})" stroke-width="1.6"/>`;
  for (let i = 0; i < nodes; i++) { const a = h(i, seed) * Math.PI * 2; s += `<circle cx="${f1(cx + r * Math.cos(a))}" cy="${f1(cy + r * Math.sin(a))}" r="5" fill="${i % 2 ? C.hay : C.mint}"/>`; }
  return s;
}

/** organic closed fence r(θ) = R(1 + a1 sin(3θ+p) + a2 cos 5θ), squashed in y */
function fence(cx, cy, R, p = 0.6, a1 = 0.08, a2 = 0.05, sq = 0.62) {
  let d = "";
  for (let i = 0; i <= 160; i++) { const t = (i / 160) * Math.PI * 2; const r = R * (1 + a1 * Math.sin(3 * t + p) + a2 * Math.cos(5 * t)); d += `${i ? "L" : "M"}${f1(cx + r * Math.cos(t))} ${f1(cy + r * Math.sin(t) * sq)}`; }
  return d + "Z";
}

/** golden-angle herd: θ = n·137.508°, r = c√n */
function herd(cx, cy, n, c, sq = 0.62) {
  let s = "";
  for (let i = 1; i <= n; i++) { const t = (i * 137.508 * Math.PI) / 180, r = c * Math.sqrt(i); s += `<circle cx="${f1(cx + r * Math.cos(t))}" cy="${f1(cy + r * Math.sin(t) * sq)}" r="${f1(5 + h(i, 4) * 2.5)}" fill="${C.cream}" opacity="${f1(0.75 + h(i, 9) * 0.25)}"/>`; }
  return s;
}

/** Gaussian PQRST heartbeat repeated across a width */
function ecg(x0, x1, y, amp, period) {
  const waves = [[0.18, 0.12, 0.025], [0.4, -0.12, 0.012], [0.45, 1, 0.012], [0.5, -0.25, 0.012], [0.72, 0.28, 0.04]];
  let d = "";
  for (let x = x0; x <= x1; x += 2) {
    const ph = ((x - x0) % period) / period;
    let v = 0; for (const [m, a, s] of waves) v += a * Math.exp(-((ph - m) ** 2) / (2 * s * s));
    d += `${x === x0 ? "M" : "L"}${x} ${f1(y - v * amp)}`;
  }
  return d;
}

/** Wood's lactation curve y = a t^b e^(-ct), drawn across a band */
function wood(x0, x1, yBase, hgt) {
  const a = 1, b = 0.25, c = 0.0045, tMax = 305;
  const peak = a * (b / c) ** b * Math.exp(-b);
  let d = "";
  for (let i = 0; i <= 120; i++) { const t = 1 + (i / 120) * tMax; const v = (a * t ** b * Math.exp(-c * t)) / peak; d += `${i ? "L" : "M"}${f1(x0 + (i / 120) * (x1 - x0))} ${f1(yBase - v * hgt)}`; }
  return d;
}

/** soft dots, hash-placed */
function sparks(n, seed) {
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${f1(h(i, seed) * W)}" cy="${f1(h(i, seed + 3) * H)}" r="${f1(1.2 + h(i, seed + 7) * 1.8)}" fill="rgba(243,227,195,${f1(0.12 + h(i, seed + 5) * 0.25)})"/>`;
  return s;
}

function padlock(cx, cy, color, open = false) {
  const sh = open ? -14 : 0;
  return `<path d="M${cx - 30} ${cy - 8}v-26a30 30 0 0 1 60 0v${open ? -4 : 26}" transform="translate(0 ${sh})" fill="none" stroke="${C.cream}" stroke-width="10" stroke-linecap="round"/>`
    + `<rect x="${cx - 50}" y="${cy - 12}" width="100" height="84" rx="18" fill="${color}"/>`
    + `<circle cx="${cx}" cy="${cy + 22}" r="10" fill="${C.deep}"/><rect x="${cx - 4}" y="${cy + 26}" width="8" height="22" rx="4" fill="${C.deep}"/>`;
}

function envelope(cx, cy, w, color) {
  const hh = w * 0.66, x = cx - w / 2, y = cy - hh / 2;
  return `<rect x="${x}" y="${y}" width="${w}" height="${f1(hh)}" rx="12" fill="rgba(255,255,255,.06)" stroke="${color}" stroke-width="5"/>`
    + `<path d="M${x + 6} ${y + 8}L${cx} ${f1(y + hh * 0.58)}L${x + w - 6} ${y + 8}" fill="none" stroke="${color}" stroke-width="5" stroke-linejoin="round"/>`;
}

const check = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.mint}"/><path d="M${cx - r * 0.42} ${cy}l${f1(r * 0.3)} ${f1(r * 0.3)}l${f1(r * 0.58)} ${f1(-r * 0.58)}" fill="none" stroke="${C.deep}" stroke-width="${f1(r * 0.2)}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** sine route between two points, zero crossings on the ends */
function route(x0, x1, y, amp, waves = 1) {
  let d = ""; for (let x = x0; x <= x1; x += 4) d += `${x === x0 ? "M" : "L"}${x} ${f1(y + amp * Math.sin((Math.PI * 2 * waves * (x - x0)) / (x1 - x0)))}`; return d;
}

// ---------- scenes (centre column x = 600, the card's centre) ----------
const glow = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(231,181,74,.07)"/><circle cx="${cx}" cy="${cy}" r="${r * 0.68}" fill="rgba(231,181,74,.08)"/>`;

const SCENES = {
  // reset code: a vault dial, the padlock opening, the code travelling in on a sine route
  reset: () => {
    const nodes = [0, 1, 2, 3, 4, 5].map((k) => `<rect x="${168 + k * 46}" y="182" width="36" height="48" rx="8" fill="rgba(3,71,51,.9)" stroke="rgba(231,181,74,.65)" stroke-width="2"/>`).join("");
    return contours([[180, 90, 1, 140], [1040, 320, 1.1, 170], [620, 420, 0.6, 140]])
      + sparks(22, 3) + nodes
      + `<path d="${route(450, 820, 206, 18, 1)}" fill="none" stroke="rgba(231,181,74,.55)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`
      + glow(900, 206, 150) + dial(900, 206, 132, 96, 8, 0.16, 4, 2) + dial(900, 206, 104, 72, 6, 0.1)
      + padlock(900, 196, C.hay, true) + check(966, 128, 20);
  },
  // account ready: a fenced paddock with the herd inside (golden angle), Wood's lactation curve on the horizon
  welcome: () => contours([[260, 330, 1, 160], [980, 80, 1, 150]]) + sparks(18, 8)
    + `<path d="${wood(80, 1120, 360, 120)}" fill="none" stroke="rgba(231,181,74,.35)" stroke-width="2.5"/>`
    + `<path d="${fence(600, 196, 250)}" fill="rgba(231,181,74,.06)" stroke="${C.hay}" stroke-width="3" stroke-dasharray="14 9"/>`
    + herd(600, 196, 46, 24) + check(820, 96, 22),
  // blocked: the same dial, padlock closed, in a muted coral ring
  blocked: () => contours([[200, 300, 1, 170], [1000, 120, 1, 160]]) + sparks(16, 11)
    + `<circle cx="600" cy="206" r="150" fill="rgba(240,138,126,.06)"/>` + dial(600, 206, 132, 96, 8, 0.15, 2, 5) + dial(600, 206, 104, 72, 6, 0.09)
    + padlock(600, 206, C.coral, false),
  // support reply: farmer node and support node joined by a sine route, a message on its way
  support: () => contours([[600, 40, 1, 180], [140, 380, 0.9, 150], [1080, 360, 0.9, 150]]) + sparks(18, 14)
    + `<path d="${route(300, 900, 214, 46, 1)}" fill="none" stroke="rgba(231,181,74,.5)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`
    + dial(300, 214, 74, 60, 5, 0.14) + `<circle cx="300" cy="214" r="44" fill="rgba(243,227,195,.1)" stroke="${C.cream}" stroke-width="4"/><circle cx="300" cy="200" r="13" fill="${C.cream}"/><path d="M276 238a24 20 0 0 1 48 0z" fill="${C.cream}"/>`
    + dial(900, 214, 74, 60, 5, 0.14) + `<circle cx="900" cy="214" r="44" fill="rgba(231,181,74,.14)" stroke="${C.hay}" stroke-width="4"/><path d="M878 214a22 22 0 0 1 44 0" fill="none" stroke="${C.hay}" stroke-width="5"/><rect x="872" y="210" width="10" height="18" rx="4" fill="${C.hay}"/><rect x="918" y="210" width="10" height="18" rx="4" fill="${C.hay}"/>`
    + envelope(600, 214, 110, C.cream) + check(650, 166, 18),
  // farm alert: a collar's heartbeat (Gaussian PQRST) and body-temperature line, one reading out of range
  alert: () => {
    // body temperature: a slow daily sine plus one fever bump; the dot is the reading that leaves the normal band
    const ty = (x) => 300 - 34 * Math.sin(((x - 60) / 1080) * Math.PI * 2 - 1.2) - 96 * Math.exp(-((x - 900) ** 2) / (2 * 70 * 70));
    let circ = ""; for (let x = 60; x <= 1140; x += 6) circ += `${x === 60 ? "M" : "L"}${x} ${f1(ty(x))}`;
    return contours([[220, 120, 1, 160], [1000, 330, 1, 160]]) + sparks(16, 17)
      + `<rect x="60" y="248" width="1080" height="62" rx="10" fill="rgba(61,214,140,.06)"/>`
      + `<path d="${ecg(60, 1140, 150, 92, 270)}" fill="none" stroke="${C.coral}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="${circ}" fill="none" stroke="${C.hay}" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="900" cy="${f1(ty(900))}" r="26" fill="rgba(240,138,126,.18)"/><circle cx="900" cy="${f1(ty(900))}" r="11" fill="${C.coral}"/>`;
  },
  // contact received: the message lands in the support inbox
  contact: () => contours([[300, 80, 1, 160], [960, 340, 1.05, 170]]) + sparks(20, 21)
    + `<path d="${route(220, 600, 214, -40, 0.5)}" fill="none" stroke="rgba(231,181,74,.5)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`
    + glow(600, 214, 140) + dial(600, 214, 120, 90, 9, 0.14, 3, 7)
    + envelope(600, 214, 150, C.cream) + check(672, 150, 22),
};

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.field2}"/><stop offset="0.75" stop-color="${C.field}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>${body}</svg>`;

mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox"] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
for (const [name, scene] of Object.entries(SCENES)) {
  const s = svg(scene());
  writeFileSync(join(here, `${name}.svg`), s);
  await page.setContent(`<html><body style="margin:0">${s}</body></html>`);
  // await page.screenshot({ path: join(OUT, `${name}.png`), clip: { x: 0, y: 0, width: W, height: H } });
  // JPEG keeps each header under ~100 KB for inboxes; the art has no transparency
  await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 82, clip: { x: 0, y: 0, width: W, height: H } });
  console.log("wrote", name);
}
await browser.close();
