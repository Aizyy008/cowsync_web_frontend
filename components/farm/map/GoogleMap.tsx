"use client";
/**
 * The one place that knows about the map provider (Google Maps JS + Routes API).
 * Pages describe what to show (fences, a draft fence, dots, a route) and get plain numbers back,
 * so swapping provider later only changes this file.
 *
 * Needs NEXT_PUBLIC_MAPS_API_KEY (Maps JavaScript API, Routes API), restricted by HTTP referrer.
 * Without a key, or if Google fails to load, `fallback` is shown instead and nothing else breaks.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

export type LatLng = { lat: number; lng: number };
export type ShapeTone = "in" | "out" | "muted";
export type Shape = {
  id: string | number;
  path?: LatLng[];
  circle?: { center: LatLng; radius: number };
  tone: ShapeTone;
  selected?: boolean;
  label: string;
  onClick?: () => void;
};
export type DotTone = "ok" | "alert" | "stale" | "me" | "place";
export type Dot = { id: string | number; at: LatLng; tone: DotTone; label: string; pulse?: boolean; onClick?: () => void };
export type Draft = { path: LatLng[]; tone: ShapeTone; onChange: (path: LatLng[]) => void };
export type RouteResult = { metres: number; seconds: number } | null;

const KEY = process.env.NEXT_PUBLIC_MAPS_API_KEY || "";
export const mapsConfigured = () => KEY.length > 10;

type G = typeof google;
let loading: Promise<G> | null = null;

/** Loads Maps JS once per page. Rejects (and lets a later call retry) when it can't. */
export function loadMaps(): Promise<G> {
  if (!mapsConfigured()) return Promise.reject(new Error("no_key"));
  if (typeof window !== "undefined" && (window as unknown as { google?: G }).google?.maps?.Map) {
    return Promise.resolve((window as unknown as { google: G }).google);
  }
  if (loading) return loading;
  loading = new Promise<G>((resolve, reject) => {
    const cb = "__csMapsReady";
    const timer = setTimeout(() => fail(new Error("timeout")), 15000);
    function fail(e: Error) {
      clearTimeout(timer);
      loading = null;
      reject(e);
    }
    (window as unknown as Record<string, unknown>)[cb] = () => {
      clearTimeout(timer);
      resolve((window as unknown as { google: G }).google);
    };
    // A bad or restricted key calls this instead of failing the script load.
    (window as unknown as Record<string, unknown>).gm_authFailure = () => {
      fail(new Error("auth"));
      window.dispatchEvent(new Event("cs-maps-auth"));
    };
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&callback=${cb}&region=PK`;
    s.async = true;
    s.onerror = () => fail(new Error("network"));
    document.head.appendChild(s);
  });
  return loading;
}

/** Driving route through the Routes API (browser call, key restricted by referrer). */
export async function drivingRoute(from: LatLng, to: LatLng, signal?: AbortSignal): Promise<{ metres: number; seconds: number; path: LatLng[] } | null> {
  if (!mapsConfigured()) return null;
  const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": KEY,
      "X-Goog-FieldMask": "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline",
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: "DRIVE",
      units: "METRIC",
    }),
  });
  if (!res.ok) return null;
  const j = await res.json().catch(() => null);
  const r = j?.routes?.[0];
  if (!r) return null;
  return { metres: r.distanceMeters ?? 0, seconds: parseInt(String(r.duration || "0"), 10) || 0, path: decodePolyline(r.polyline?.encodedPolyline || "") };
}

/** A place name to a point (Geocoding API), biased to Pakistan. Null when nothing matches. */
export async function geocode(q: string): Promise<LatLng | null> {
  if (!mapsConfigured() || !q.trim()) return null;
  const u = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(q.trim().slice(0, 120))}&region=pk&key=${encodeURIComponent(KEY)}`;
  const j = await fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const loc = j?.results?.[0]?.geometry?.location;
  return loc && typeof loc.lat === "number" ? { lat: loc.lat, lng: loc.lng } : null;
}

/** Google's encoded polyline format (precision 5). */
export function decodePolyline(s: string): LatLng[] {
  const out: LatLng[] = [];
  let i = 0, lat = 0, lng = 0;
  while (i < s.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, b: number;
      do {
        b = s.charCodeAt(i++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20 && i < s.length);
      const d = result & 1 ? ~(result >> 1) : result >> 1;
      if (which === 0) lat += d;
      else lng += d;
    }
    out.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return out;
}

const TONE: Record<ShapeTone, { stroke: string; fill: string; fillOpacity: number }> = {
  in: { stroke: "#12a36d", fill: "#12a36d", fillOpacity: 0.14 },
  out: { stroke: "#e0513f", fill: "#e0513f", fillOpacity: 0.2 },
  muted: { stroke: "#9aa5a0", fill: "#9aa5a0", fillOpacity: 0.08 },
};

type Props = {
  label: string;
  shapes?: Shape[];
  draft?: Draft | null;
  dots?: Dot[];
  route?: LatLng[] | null;
  /** When this changes the map frames these points. */
  fit?: { key: string; points: LatLng[] };
  onClick?: (p: LatLng) => void;
  satellite?: boolean;
  className?: string;
  fallback: ReactNode;
  children?: ReactNode;
  /** Told once the map loads (true) or can't (false), so a page can hide tools that need it. */
  onStatus?: (ok: boolean) => void;
};

export function MapView({ label, shapes = [], draft, dots = [], route, fit, onClick, satellite, className = "", fallback, children, onStatus }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const [g, setG] = useState<G | null>(null);
  const [failed, setFailed] = useState(!mapsConfigured());
  const map = useRef<google.maps.Map | null>(null);
  const clickRef = useRef(onClick);
  clickRef.current = onClick;

  useEffect(() => {
    if (!mapsConfigured()) return;
    let live = true;
    loadMaps()
      .then((gg) => {
        if (!live) return;
        setG(gg);
        onStatus?.(true);
      })
      .catch(() => {
        if (!live) return;
        setFailed(true);
        onStatus?.(false);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Google reports a rejected key after the script has loaded.
  useEffect(() => {
    const off = () => {
      setFailed(true);
      onStatus?.(false);
    };
    window.addEventListener("cs-maps-auth", off);
    return () => window.removeEventListener("cs-maps-auth", off);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The map itself.
  useEffect(() => {
    if (!g || !el.current || map.current) return;
    const m = new g.maps.Map(el.current, {
      center: { lat: 30.3753, lng: 69.3451 },
      zoom: 5,
      mapTypeId: satellite ? "hybrid" : "roadmap",
      streetViewControl: false,
      fullscreenControl: true,
      mapTypeControl: true,
      mapTypeControlOptions: { position: g.maps.ControlPosition.TOP_RIGHT },
      clickableIcons: false,
      gestureHandling: "cooperative",
      tilt: 0,
    });
    m.addListener("click", (e: google.maps.MapMouseEvent) => {
      if (e.latLng && clickRef.current) clickRef.current({ lat: e.latLng.lat(), lng: e.latLng.lng() });
    });
    map.current = m;
  }, [g, satellite]);

  // Saved fences and zones.
  useEffect(() => {
    const m = map.current;
    if (!g || !m) return;
    const objs: (google.maps.Polygon | google.maps.Circle)[] = [];
    for (const s of shapes) {
      const t = TONE[s.tone];
      const common = {
        map: m,
        strokeColor: t.stroke,
        strokeOpacity: 0.95,
        strokeWeight: s.selected ? 4 : 2,
        fillColor: t.fill,
        fillOpacity: s.selected ? t.fillOpacity + 0.08 : t.fillOpacity,
        clickable: !!s.onClick && !draft,
        zIndex: s.selected ? 3 : s.tone === "out" ? 2 : 1,
      };
      const o = s.path ? new g.maps.Polygon({ ...common, paths: s.path }) : s.circle ? new g.maps.Circle({ ...common, center: s.circle.center, radius: s.circle.radius }) : null;
      if (!o) continue;
      if (s.onClick && !draft) o.addListener("click", () => s.onClick?.());
      objs.push(o);
    }
    return () => objs.forEach((o) => o.setMap(null));
  }, [g, shapes, draft]);

  // The fence being drawn: Google's own vertex handles (drag a corner, drag a midpoint to add one).
  const draftPathKey = draft ? JSON.stringify(draft.path) : "";
  const draftRef = useRef(draft);
  draftRef.current = draft;
  useEffect(() => {
    const m = map.current;
    if (!g || !m || !draft) return;
    const t = TONE[draft.tone];
    const opts = { map: m, editable: true, clickable: false, strokeColor: t.stroke, strokeWeight: 3, zIndex: 5 };
    const poly =
      draft.path.length >= 3
        ? new g.maps.Polygon({ ...opts, paths: draft.path, fillColor: t.fill, fillOpacity: t.fillOpacity + 0.06 })
        : new g.maps.Polyline({ ...opts, path: draft.path, strokeOpacity: 0.95 });
    const path = poly instanceof g.maps.Polygon ? poly.getPath() : (poly as google.maps.Polyline).getPath();
    const push = () => draftRef.current?.onChange(path.getArray().map((p) => ({ lat: p.lat(), lng: p.lng() })));
    const ls = ["set_at", "insert_at", "remove_at"].map((ev) => path.addListener(ev, push));
    return () => {
      ls.forEach((l) => l.remove());
      poly.setMap(null);
    };
    // Rebuilt only when the path changes from outside (a click, undo or clear), never mid-drag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, draftPathKey, draft?.tone, !!draft]);

  // Dots: HTML overlays, so they can pulse like the public site's pointers.
  useEffect(() => {
    const m = map.current;
    if (!g || !m || dots.length === 0) return;
    const gm = g.maps;
    class DotLayer extends gm.OverlayView {
      nodes: { d: Dot; n: HTMLElement }[] = [];
      onAdd() {
        const pane = this.getPanes()?.overlayMouseTarget;
        for (const d of dots) {
          const n = document.createElement(d.onClick ? "button" : "span");
          n.className = `cs-mapdot t-${d.tone}${d.pulse ? " pulse" : ""}`;
          n.setAttribute("aria-label", d.label);
          n.title = d.label;
          if (d.onClick) {
            (n as HTMLButtonElement).type = "button";
            n.addEventListener("click", (e) => {
              e.stopPropagation();
              d.onClick?.();
            });
          }
          n.innerHTML = '<i aria-hidden="true"></i>';
          pane?.appendChild(n);
          this.nodes.push({ d, n });
        }
      }
      draw() {
        const pr = this.getProjection();
        if (!pr) return;
        for (const { d, n } of this.nodes) {
          const p = pr.fromLatLngToDivPixel(new gm.LatLng(d.at.lat, d.at.lng));
          if (p) n.style.transform = `translate(${p.x}px, ${p.y}px)`;
        }
      }
      onRemove() {
        this.nodes.forEach(({ n }) => n.remove());
        this.nodes = [];
      }
    }
    const layer = new DotLayer();
    layer.setMap(m);
    return () => layer.setMap(null);
  }, [g, dots]);

  // A route line.
  useEffect(() => {
    const m = map.current;
    if (!g || !m || !route || route.length < 2) return;
    const casing = new g.maps.Polyline({ map: m, path: route, strokeColor: "#0b3d2c", strokeOpacity: 0.55, strokeWeight: 8, zIndex: 1 });
    const line = new g.maps.Polyline({
      map: m,
      path: route,
      strokeOpacity: 0,
      zIndex: 2,
      icons: [{ icon: { path: "M 0,-1 0,1", strokeOpacity: 1, strokeColor: "#34d399", scale: 3 }, offset: "0", repeat: "14px" }],
    });
    // Dashes that flow from you to the clinic.
    let off = 0;
    const id = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : window.setInterval(() => {
          off = (off + 1) % 14;
          const icons = line.get("icons");
          icons[0].offset = `${off}px`;
          line.set("icons", icons);
        }, 80);
    return () => {
      if (id) clearInterval(id);
      casing.setMap(null);
      line.setMap(null);
    };
  }, [g, route]);

  // Frame the points when asked.
  const fitKey = fit?.key || "";
  useEffect(() => {
    const m = map.current;
    if (!g || !m || !fit || fit.points.length === 0) return;
    if (fit.points.length === 1) {
      m.setCenter(fit.points[0]);
      m.setZoom(16);
      return;
    }
    const b = new g.maps.LatLngBounds();
    fit.points.forEach((p) => b.extend(p));
    m.fitBounds(b, 48);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, fitKey]);

  if (failed) return <div className={`frm-map frm-map-off ${className}`}>{fallback}</div>;
  return (
    <div className={`frm-map ${className}`}>
      <div ref={el} className="frm-map-canvas" role="application" aria-label={label} />
      {!g && <div className="frm-map-wait" aria-hidden="true" />}
      {children}
    </div>
  );
}
