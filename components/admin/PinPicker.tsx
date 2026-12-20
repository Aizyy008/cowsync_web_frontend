"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { geocode, mapsConfigured, MapView, type LatLng } from "@/components/farm/map/GoogleMap";
import { useT } from "@/lib/i18n/client";

const parse = (s: string): LatLng | null => {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/.exec(s || "");
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
};
const fmt = (p: LatLng) => `${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`;

/**
 * A clinic's map location: tap the map, find it from the address, or type "lat, lng".
 * The value is "lat, lng" or "" (no location). The server re-validates both numbers.
 */
export default function PinPicker({ id, describedBy, value, onChange, address }: { id: string; describedBy?: string; value: string; onChange: (v: string) => void; address?: string }) {
  const tr = useT();
  const p = parse(value);
  const [finding, setFinding] = useState(false);
  const [mapOk, setMapOk] = useState(mapsConfigured());
  const dots = useMemo(() => (p ? [{ id: "pin", at: p, tone: "place" as const, label: tr("Clinic location"), pulse: true }] : []), [p, tr]);
  const [fitKey, setFitKey] = useState("start");
  const fit = useMemo(() => ({ key: fitKey, points: p ? [p] : [] }), [fitKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const find = async () => {
    if (!address?.trim()) return toast.error(tr("Enter the clinic's address first."));
    setFinding(true);
    const r = await geocode(`${address}, Pakistan`).catch(() => null);
    setFinding(false);
    if (!r) return toast.error(tr("We couldn't find that address. Tap the map instead."));
    onChange(fmt(r));
    setFitKey(`find:${Date.now()}`);
  };
  return (
    <div className="adm-pin">
      <div className="adm-pin-row">
        <input id={id} aria-describedby={describedBy} className={`input${value && !p ? " is-invalid" : ""}`} placeholder={tr("e.g. 33.684420, 73.047885")} value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" autoComplete="off" dir="ltr" />
        {mapOk && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={find} disabled={finding}>
            <Icon name="search" size={15} />
            {finding ? tr("Finding…") : tr("From address")}
          </button>
        )}
        {value && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")}>
            {tr("Clear")}
          </button>
        )}
      </div>
      {mapOk && (
        <MapView
          className="adm-pin-map"
          label={tr("Map. Tap the clinic's location.")}
          dots={dots}
          fit={fit}
          onClick={(q) => onChange(fmt(q))}
          onStatus={setMapOk}
          fallback={null}
        />
      )}
    </div>
  );
}
