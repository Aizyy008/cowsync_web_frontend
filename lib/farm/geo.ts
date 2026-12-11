/**
 * Fence maths for live figures while drawing. Mirrors the server (cowsync_web_backend
 * personalized_profile/v1/farm/geo.py), which stays the authority: it recomputes and validates on save.
 */
export type LatLng = { lat: number; lng: number };

const R = 6371008.8;
const rad = (d: number) => (d * Math.PI) / 180;
export const MAX_CORNERS = 100;
export const MIN_AREA = 25;

export function haversine(a: LatLng, b: LatLng) {
  const p1 = rad(a.lat), p2 = rad(b.lat);
  const dp = p2 - p1, dl = rad(b.lng - a.lng);
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function project(pts: LatLng[]) {
  const lat0 = pts.reduce((t, p) => t + p.lat, 0) / pts.length;
  const lng0 = pts.reduce((t, p) => t + p.lng, 0) / pts.length;
  const k = Math.cos(rad(lat0));
  return { lat0, lng0, k, xy: pts.map((p) => [R * rad(p.lng - lng0) * k, R * rad(p.lat - lat0)] as [number, number]) };
}

export function metrics(pts: LatLng[]) {
  if (pts.length < 3) {
    const open = pts.slice(1).reduce((t, p, i) => t + haversine(pts[i], p), 0);
    return { area: 0, perimeter: open, centre: null as LatLng | null };
  }
  const { lat0, lng0, k, xy } = project(pts);
  let a2 = 0, cx = 0, cy = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i];
    const [x2, y2] = xy[(i + 1) % xy.length];
    const c = x1 * y2 - x2 * y1;
    a2 += c;
    cx += (x1 + x2) * c;
    cy += (y1 + y2) * c;
  }
  const area = Math.abs(a2) / 2;
  const centre = Math.abs(a2) > 1e-9 ? { lat: lat0 + (cy / (3 * a2) / R) * (180 / Math.PI), lng: lng0 + (cx / (3 * a2) / (R * k)) * (180 / Math.PI) } : null;
  const perimeter = pts.reduce((t, p, i) => t + haversine(p, pts[(i + 1) % pts.length]), 0);
  return { area, perimeter, centre };
}

function orient(p: number[], q: number[], r: number[]) {
  const v = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1;
}

/** The first problem that would stop the server saving this shape, in the same words, or null. */
export function shapeProblem(pts: LatLng[]): string | null {
  if (pts.length < 3) return "A fence needs at least 3 corners.";
  if (pts.length > MAX_CORNERS) return `A fence can have at most ${MAX_CORNERS} corners.`;
  const { xy } = project(pts);
  const n = xy.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      if (j === i || j === (i + 1) % n || i === (j + 1) % n) continue;
      const a = xy[i], b = xy[(i + 1) % n], c = xy[j], d = xy[(j + 1) % n];
      const o = [orient(a, b, c), orient(a, b, d), orient(c, d, a), orient(c, d, b)];
      if (o[0] !== o[1] && o[2] !== o[3] && !o.includes(0)) return "The fence lines cross. Draw the corners in order around the field.";
    }
  if (metrics(pts).area < MIN_AREA) return "The fence is too small. Draw it around the whole field.";
  return null;
}

export const areaText = (m2: number) =>
  m2 >= 10000 ? `${(m2 / 10000).toLocaleString("en-US", { maximumFractionDigits: 2 })} ha` : `${Math.round(m2).toLocaleString("en-US")} m²`;
/** Pakistani farmers count land in acres and kanals too. */
export const acresText = (m2: number) => `${(m2 / 4046.856).toLocaleString("en-US", { maximumFractionDigits: 2 })} acres`;
export const lengthText = (m: number) => (m >= 1000 ? `${(m / 1000).toLocaleString("en-US", { maximumFractionDigits: 2 })} km` : `${Math.round(m).toLocaleString("en-US")} m`);
