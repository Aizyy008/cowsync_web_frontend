"use client";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import EmptyArt from "@/components/console/EmptyArt";
import { Avatar, EmptyState, SearchBox, SkeletonRows } from "@/components/console/ui";
import { fmtRs, qs, useApi, useUrlState } from "@/lib/console/hooks";
import { FarmErrorState } from "./bits";
import { drivingRoute, MapView, type Dot, type LatLng } from "./map/GoogleMap";
import { haversine, lengthText } from "@/lib/farm/geo";

type Vet = {
  id: number;
  name: string;
  initials: string;
  speciality: string;
  clinic: string;
  address: string;
  fee: number | null;
  hours: string;
  phone: string;
  image_url: string | null;
  location: LatLng | null;
  email?: string;
  about?: string;
};

const durText = (s: number) => {
  const m = Math.max(1, Math.round(s / 60));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim();
};
const dirUrl = (v: Vet) =>
  v.location
    ? `https://www.google.com/maps/dir/?api=1&destination=${v.location.lat},${v.location.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.clinic} ${v.address}`)}`;

/** Your position lives in this page's memory only: it is never sent to CowSync or saved. */
function useMyPlace() {
  const [me, setMe] = useState<LatLng | null>(null);
  const [asking, setAsking] = useState(false);
  const ask = () => {
    if (!("geolocation" in navigator)) {
      toast.error("This browser can't share its location.");
      return;
    }
    setAsking(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude });
        setAsking(false);
      },
      (e) => {
        setAsking(false);
        toast.error(e.code === 1 ? "Location is blocked for CowSync. Allow it in the browser's site settings to sort by distance." : "We couldn't get your location. Try again outside or near a window.");
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  };
  return { me, asking, ask };
}

function Clinic({ id, me, asking, ask, onBack }: { id: number; me: LatLng | null; asking: boolean; ask: () => void; onBack: () => void }) {
  const { data, error, reload } = useApi<Vet>(`farm/vets/${id}`);
  const v = data && data.id === id ? data : null;
  const [route, setRoute] = useState<{ metres: number; seconds: number; path: LatLng[] } | null | "none">(null);

  useEffect(() => {
    setRoute(null);
    if (!v?.location || !me) return;
    const ctrl = new AbortController();
    drivingRoute(me, v.location, ctrl.signal)
      .then((r) => setRoute(r || "none"))
      .catch(() => !ctrl.signal.aborted && setRoute("none"));
    return () => ctrl.abort();
  }, [v?.location, me, v]);

  const dots = useMemo<Dot[]>(() => {
    const out: Dot[] = [];
    if (v?.location) out.push({ id: "clinic", at: v.location, tone: "place", pulse: true, label: v.clinic || v.name });
    if (me) out.push({ id: "me", at: me, tone: "me", pulse: true, label: "You are here" });
    return out;
  }, [v, me]);
  const fit = useMemo(() => ({ key: `${id}:${me ? 1 : 0}:${route && route !== "none" ? 1 : 0}`, points: route && route !== "none" ? route.path : dots.map((d) => d.at) }), [id, me, route, dots]);

  if (error && !data) return <div className="card"><FarmErrorState error={error} onRetry={reload} /></div>;
  if (!v) return <div className="card"><SkeletonRows rows={5} cols={2} /></div>;
  const straight = me && v.location ? haversine(me, v.location) : null;
  // Fee, hours and address come from the clinic record an admin keeps in CowSync; show only what is filled in.
  const facts: [string, string][] = [];
  if (v.fee != null) facts.push(["Consultation fee", fmtRs(v.fee)]);
  if (v.hours?.trim()) facts.push(["Hours", v.hours.trim()]);
  if (v.address?.trim()) facts.push(["Address", v.address.trim()]);
  const missing = [v.fee == null && "fee", !v.hours?.trim() && "hours", !v.address?.trim() && "address"].filter(Boolean) as string[];
  const listText = (xs: string[]) => {
    const t = xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0];
    return t.charAt(0).toUpperCase() + t.slice(1);
  };
  return (
    <article className="frm-clinic" aria-labelledby="frm-clinic-h">
      <button type="button" className="btn btn-ghost btn-sm frm-back" onClick={onBack}>
        <Icon name="left" size={15} />
        All veterinarians
      </button>
      <div className="card frm-clinic-card">
        <div className="adm-dhead">
          <Avatar name={v.name.replace(/^Dr\.?\s+/, "")} src={v.image_url} size="lg" />
          <div style={{ minWidth: 0 }}>
            <h2 id="frm-clinic-h">{v.name}</h2>
            <p className="muted">
              {v.speciality}
              {v.clinic && ` · ${v.clinic}`}
            </p>
          </div>
        </div>
        {v.about && <p className="frm-about">{v.about}</p>}
        {/* Old facts grid: address forced onto its own row, and "Ask the clinic" repeated when fee and hours were both missing.
        <dl className="frm-kv">
          <div>
            <dt>Consultation fee</dt>
            <dd>(v.fee != null ? fmtRs(v.fee) : "Ask the clinic")</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>(v.hours || "Ask the clinic")</dd>
          </div>
          <div style=(( gridColumn: "1 / -1" ))>
            <dt>Address</dt>
            <dd>(v.address || "–")</dd>
          </div>
        </dl>
        */}
        {facts.length > 0 && (
          <dl className="frm-kv frm-clinic-facts">
            {facts.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
        )}
        {missing.length > 0 && <p className="muted small frm-clinic-miss">{listText(missing)} not listed yet. Ask when you call.</p>}
        <div className="frm-clinic-act">
          {v.phone && (
            <a className="btn btn-primary" href={`tel:${v.phone.replace(/[^\d+]/g, "")}`}>
              <Icon name="phone" size={16} />
              Call {v.phone}
            </a>
          )}
          {v.email && (
            <a className="btn btn-secondary" href={`mailto:${v.email}`}>
              <Icon name="mail" size={16} />
              Email
            </a>
          )}
          <a className="btn btn-secondary" href={dirUrl(v)} target="_blank" rel="noopener noreferrer">
            <Icon name="map" size={16} />
            Directions in Google Maps
          </a>
        </div>
      </div>

      <div className="card frm-route">
        <div className="frm-route-h">
          <h3>Route</h3>
          {route && route !== "none" ? (
            <span className="frm-route-fig">
              <b>{lengthText(route.metres)}</b>
              <span className="muted">by road, about {durText(route.seconds)}</span>
            </span>
          ) : straight != null ? (
            <span className="frm-route-fig">
              <b>{lengthText(straight)}</b>
              <span className="muted">{route === "none" ? "straight line, no road route found" : "straight line"}</span>
            </span>
          ) : null}
        </div>
        {!v.location ? (
          <div className="frm-mapoff">
            <EmptyArt kind="route" />
            <p className="muted">This clinic hasn&apos;t added its map location yet. Use the address above, or open it in Google Maps.</p>
          </div>
        ) : (
          <>
            {!me && (
              <div className="frm-route-ask">
                <span className="muted small">Share your location to see the road distance and time. It stays on this device.</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={ask} disabled={asking}>
                  <Icon name="pin" size={15} />
                  {asking ? "Finding you…" : "Use my location"}
                </button>
              </div>
            )}
            <MapView
              className="frm-route-map"
              label={`Map from your location to ${v.clinic || v.name}`}
              dots={dots}
              route={route && route !== "none" ? route.path : null}
              fit={fit}
              fallback={
                <div className="frm-mapoff">
                  <EmptyArt kind="foldmap" />
                  <p className="muted">The map isn&apos;t available right now. The Google Maps link above still gives turn-by-turn directions.</p>
                </div>
              }
            />
          </>
        )}
      </div>
    </article>
  );
}

export function VetsPage() {
  const url = useUrlState();
  const q = url.get("q");
  const open = Number(url.get("open")) || null;
  const { data, error, loading, reload } = useApi<{ results: Vet[] }>(qs("farm/vets", { q }));
  const { me, asking, ask } = useMyPlace();

  const rows = useMemo(() => {
    const list = (data?.results ?? []).map((v) => ({ v, d: me && v.location ? haversine(me, v.location) : null }));
    if (me) list.sort((a, b) => (a.d ?? Infinity) - (b.d ?? Infinity));
    return list;
  }, [data, me]);

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Veterinarians</h1>
          <p className="muted">{me ? "Nearest first, from where you are now" : "Clinics listed by CowSync, with fees and opening hours"}</p>
        </div>
        {!me && !open && rows.length > 0 && (
          <div className="actions">
            <button type="button" className="btn btn-secondary" onClick={ask} disabled={asking}>
              <Icon name="pin" size={16} />
              {asking ? "Finding you…" : "Sort by distance"}
            </button>
          </div>
        )}
      </div>
      {/* Whole-page states fill the page width (like Live vitals). Inside the list/detail grid they were
          squeezed into the 400px list column with an empty space beside them. */}
      {!open && error && !data ? (
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      ) : !open && !data ? (
        <div className="card">
          <SkeletonRows rows={4} cols={2} />
        </div>
      ) : !open && !q && !loading && rows.length === 0 ? (
        <div className="card">
          <EmptyState art="route" title="No veterinarians listed yet" text="The CowSync team adds clinics region by region. Check back soon." />
        </div>
      ) : (
      <div className={`frm-vets${open ? " has-open" : ""}${!open && rows.length === 0 ? " is-solo" : ""}`}>
        <section className="frm-vet-list" aria-label="Veterinarians">
          <SearchBox value={q} onChange={(v) => url.set({ q: v, open: null })} placeholder="Name, clinic, speciality or town" label="Search veterinarians" />
          {error && !data ? (
            <div className="card">
              <FarmErrorState error={error} onRetry={reload} />
            </div>
          ) : !data || (loading && rows.length === 0) ? (
            <div className="card">
              <SkeletonRows rows={4} cols={2} />
            </div>
          ) : rows.length === 0 ? (
            <div className="card">
              <EmptyState art="route" title={q ? "No veterinarian matches" : "No veterinarians listed yet"} text={q ? "Try a town name or a speciality such as surgery." : "The CowSync team adds clinics region by region. Check back soon."} />
            </div>
          ) : (
            <ul>
              {rows.map(({ v, d }) => (
                <li key={v.id}>
                  <button type="button" className={`card frm-vet${v.id === open ? " on" : ""}`} onClick={() => url.set({ open: v.id }, { resetPage: false })} aria-current={v.id === open ? "true" : undefined}>
                    <Avatar name={v.name.replace(/^Dr\.?\s+/, "")} src={v.image_url} />
                    <span className="frm-fence-main">
                      <b>{v.name}</b>
                      <span className="muted">{[v.speciality, v.clinic].filter(Boolean).join(" · ")}</span>
                      <span className="muted small">{v.address}</span>
                    </span>
                    <span className="frm-fence-n">
                      {d != null ? <b>{lengthText(d)}</b> : v.fee != null ? <b>{fmtRs(v.fee)}</b> : null}
                      <small className="muted">{d != null ? "away" : v.fee != null ? "fee" : ""}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        {open ? (
          <Clinic key={open} id={open} me={me} asking={asking} ask={ask} onBack={() => url.set({ open: null }, { resetPage: false })} />
        ) : rows.length === 0 ? null : (
          <div className="card frm-vet-pick">
            <EmptyArt kind="route" />
            <p className="muted">Choose a veterinarian to see the clinic, call them and get the route from where you are.</p>
          </div>
        )}
      </div>
      )}
    </>
  );
}
