"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import EmptyArt from "@/components/console/EmptyArt";
import { Btn, Drawer, EmptyState, Field, Modal, SkeletonRows } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { useFarm } from "./FarmShell";
import { FarmErrorState } from "./bits";
import { geocode, mapsConfigured, MapView, type Dot, type LatLng, type Shape } from "./map/GoogleMap";
import { acresText as acresEn, areaText as areaEn, lengthText as lengthEn, MAX_CORNERS, metrics, shapeProblem } from "@/lib/farm/geo";
import { useFmt, useT } from "@/lib/i18n/client";
import { api, ConsoleError, type Fence, type FenceDetail, type FenceKind, type FenceList } from "@/lib/farm/api";

type DraftState = { editId: number | null; farm: string; name: string; kind: FenceKind; path: LatLng[]; undo: LatLng[][] };

const fencePoints = (f: Fence): LatLng[] => (f.polygon && f.polygon.length ? f.polygon : [f.centre]);
const circleRadius = (f: Fence) => Math.sqrt(Math.max(0, f.area) / Math.PI);

/** Area, length and time in the page language. */
function useGeoFmt() {
  const f = useFmt();
  return { ...f, areaText: (m2: number) => areaEn(m2, f.lang), acresText: (m2: number) => acresEn(m2, f.lang), lengthText: (m: number) => lengthEn(m, f.lang), minutesText: f.mins };
}

function KindSeg({ value, onChange }: { value: FenceKind; onChange: (k: FenceKind) => void }) {
  const tr = useT();
  return (
    <div className="seg3 frm-kind" role="radiogroup" aria-label={tr("Type")}>
      {(
        [
          ["keep_in", tr("Keep cows in"), "fence"],
          ["keep_out", tr("No-go zone"), "ban"],
        ] as const
      ).map(([k, label, icon]) => (
        <button key={k} type="button" role="radio" aria-checked={value === k} className={value === k ? "on" : ""} onClick={() => onChange(k)}>
          <Icon name={icon} size={15} />
          {label}
        </button>
      ))}
    </div>
  );
}

/** The side panel while drawing: name, type, live figures, place search and save. */
function DrawPanel({
  d,
  setD,
  farms,
  errs,
  busy,
  margin,
  onSave,
  onCancel,
  onFind,
}: {
  d: DraftState;
  setD: (fn: (d: DraftState) => DraftState) => void;
  farms: { id: number; name: string; location: string }[];
  errs: Record<string, string>;
  busy: boolean;
  margin: number;
  onSave: () => void;
  onCancel: () => void;
  onFind: (q: string) => void;
}) {
  const tr = useT();
  const { areaText, acresText, lengthText } = useGeoFmt();
  const m = metrics(d.path);
  const problem = d.path.length >= 3 ? shapeProblem(d.path) : null;
  const [q, setQ] = useState("");
  const undo = () => setD((x) => (x.undo.length ? { ...x, path: x.undo[x.undo.length - 1], undo: x.undo.slice(0, -1) } : x));
  const clear = () => setD((x) => (x.path.length ? { ...x, path: [], undo: [...x.undo, x.path] } : x));
  return (
    <div className="card frm-draw" aria-live="polite">
      <div className="frm-side-h">
        <h2>{d.editId ? tr("Edit fence") : tr("New fence")}</h2>
      </div>
      <ol className="frm-draw-steps">
        <li className={d.path.length >= 3 ? "done" : ""}>{tr("Tap the map at each corner of the field, in order around it.")}</li>
        <li>{tr("Drag a corner to move it, or drag a midpoint to add one.")}</li>
      </ol>
      {!d.editId && farms.length > 1 && (
        <Field label={tr("Farm")} required error={errs.farm}>
          {(id, db) => (
            <select id={id} aria-describedby={db} className="input" value={d.farm} onChange={(e) => setD((x) => ({ ...x, farm: e.target.value }))}>
              <option value="">{tr("Choose a farm")}</option>
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      <Field label={tr("Name")} required error={errs.name}>
        {(id, db) => <input id={id} aria-describedby={db} className="input" maxLength={80} placeholder={tr("e.g. North paddock")} value={d.name} onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))} />}
      </Field>
      <KindSeg value={d.kind} onChange={(kind) => setD((x) => ({ ...x, kind }))} />
      <p className="frm-hint">{d.kind === "keep_out" ? tr("An alert is raised when a cow walks into this area, such as a pond, road or crop.") : tr("An alert is raised when a cow leaves this area.")}</p>

      <form
        className="frm-find"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) onFind(q.trim());
        }}
      >
        <label className="sr" htmlFor="frm-find-q">
          {tr("Find a place on the map")}
        </label>
        <input id="frm-find-q" className="input" placeholder={tr("Find a village or town")} value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit" className="btn btn-secondary btn-sm" aria-label={tr("Find on the map")}>
          <Icon name="search" size={15} />
        </button>
      </form>

      <dl className="frm-figs">
        <div>
          <dt>{tr("Corners")}</dt>
          <dd className="ltr">
            {d.path.length}
            <small> / {MAX_CORNERS}</small>
          </dd>
        </div>
        <div>
          <dt>{tr("Area")}</dt>
          <dd>{m.area ? areaText(m.area) : "–"}</dd>
          {m.area > 0 && <small>{acresText(m.area)}</small>}
        </div>
        <div>
          <dt>{tr("Perimeter")}</dt>
          <dd>{m.perimeter ? lengthText(m.perimeter) : "–"}</dd>
        </div>
      </dl>
      {(problem || errs.polygon) && (
        <div className="alert alert-warn" role="alert">
          <Icon name="alert" size={16} />
          <span>{errs.polygon ? tr(errs.polygon) : problem ? tr(problem, { n: MAX_CORNERS }) : null}</span>
        </div>
      )}
      <p className="frm-hint">{tr("Alerts allow {m} m for GPS drift and wait for a second reading before telling you.", { m: Math.round(margin) })}</p>
      <div className="frm-draw-tools">
        <button type="button" className="btn btn-secondary btn-sm" onClick={undo} disabled={!d.undo.length}>
          <Icon name="refresh" size={15} />
          {tr("Undo")}
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clear} disabled={!d.path.length}>
          <Icon name="x" size={15} />
          {tr("Clear")}
        </button>
      </div>
      <div className="frm-draw-f">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
          {tr("Cancel")}
        </button>
        <Btn busy={busy} onClick={onSave} disabled={d.path.length < 3 || !!problem}>
          {d.editId ? tr("Save changes") : tr("Save fence")}
        </Btn>
      </div>
    </div>
  );
}

function FenceDrawer({ id, canEdit, onClose, onEdit, onDeleted }: { id: number | null; canEdit: boolean; onClose: () => void; onEdit: (f: Fence) => void; onDeleted: () => void }) {
  const tr = useT();
  const { areaText, acresText, lengthText, minutesText, when: fmtWhen, date: fmtDate, num } = useGeoFmt();
  const { data, error, reload } = useApi<FenceDetail>(id ? `farm/fences/${id}` : null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const f = data && data.fence.id === id ? data.fence : null;
  const h = f ? data!.history : null;
  const remove = async () => {
    if (!f) return;
    setBusy(true);
    try {
      await api(`farm/fences/${f.id}`, { method: "DELETE" });
      toast.success(tr("{name} deleted", { name: f.name }));
      setConfirm(false);
      onDeleted();
    } catch (e) {
      toast.error(tr(e instanceof ConsoleError ? e.message : "Couldn't delete the fence."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Drawer
        open={id !== null}
        onClose={onClose}
        label={f ? f.name : tr("Fence")}
        footer={
          f && (
            <>
              <button type="button" className="btn btn-soft-danger" onClick={() => setConfirm(true)}>
                <Icon name="trash" size={15} />
                {tr("Delete")}
              </button>
              {canEdit && (
                <button type="button" className="btn btn-primary" onClick={() => onEdit(f)}>
                  <Icon name="pen" size={15} />
                  {f.shape === "circle" ? tr("Redraw as corners") : tr("Edit shape")}
                </button>
              )}
            </>
          )
        }
      >
        {error && !data ? (
          <FarmErrorState error={error} onRetry={reload} />
        ) : !f || !h ? (
          <SkeletonRows rows={5} cols={2} />
        ) : (
          <>
            <div className="adm-dhead">
              <span className={`adm-thumb none ${f.kind === "keep_out" ? "tone-alert" : "tone-land"}`} aria-hidden="true">
                <Icon name={f.kind === "keep_out" ? "ban" : "fence"} size={18} />
              </span>
              <div>
                <h2>{f.name}</h2>
                <p className="muted">
                  {f.farm.name}
                  {f.kind === "keep_out" && ` · ${tr("No-go zone")}`}
                </p>
              </div>
            </div>
            {f.shape === "circle" && (
              <div className="alert alert-info">
                <Icon name="info" size={16} />
                <span>{tr("Set up in the app as a circle from its centre and area. Redraw it with corners for exact alerts along the real field edge.")}</span>
              </div>
            )}
            <dl className="frm-kv">
              <div>
                <dt>{tr("Area")}</dt>
                <dd>
                  {areaText(f.area)} <small className="muted">({acresText(f.area)})</small>
                </dd>
              </div>
              <div>
                <dt>{tr("Perimeter")}</dt>
                <dd>{f.perimeter ? lengthText(f.perimeter) : "–"}</dd>
              </div>
              {f.polygon && (
                <div>
                  <dt>{tr("Corners")}</dt>
                  <dd>{num(f.polygon.length)}</dd>
                </div>
              )}
              {f.cows_inside != null && (
                <div>
                  <dt>{f.kind === "keep_out" ? tr("Cows in the zone") : tr("Cows inside")}</dt>
                  <dd>{num(f.cows_inside)}</dd>
                </div>
              )}
              <div>
                <dt>{tr("Centre")}</dt>
                <dd className="frm-num ltr">
                  {f.centre.lat.toFixed(5)}, {f.centre.lng.toFixed(5)}
                </dd>
              </div>
              <div>
                <dt>{tr("Last changed")}</dt>
                <dd>{fmtDate(f.updated_at || f.created_at)}</dd>
              </div>
            </dl>

            <h4>{tr("Last {n} days", { n: h.days })}</h4>
            <div className="frm-histstats">
              <div>
                <b>{num(h.breaches)}</b>
                <span>{h.breaches === 1 ? tr("breach") : tr("breaches")}</span>
              </div>
              <div>
                <b>{num(h.cows)}</b>
                <span>{h.cows === 1 ? tr("cow involved") : tr("cows involved")}</span>
              </div>
              <div>
                <b>{h.median_minutes_to_return == null ? "–" : minutesText(h.median_minutes_to_return)}</b>
                <span>{tr("typical time to return")}</span>
              </div>
            </div>
            {h.recent.length === 0 ? (
              <p className="muted frm-hint">{tr("No cow has crossed this line in that time.")}</p>
            ) : (
              <ul className="frm-events">
                {h.recent.map((e) => (
                  <li key={e.id}>
                    <span className={`frm-ev-dot ${e.open ? "open" : ""}`} aria-hidden="true" />
                    <div>
                      <b>{e.cow.label || e.cow.tag}</b>
                      <span className="muted">
                        {fmtWhen(e.start)}
                        {e.metres != null && ` · ${lengthText(e.metres)}`}
                      </span>
                    </div>
                    <span className="frm-ev-dur">{e.open ? tr("Still out") : minutesText(e.minutes)}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Drawer>
      <Modal
        open={confirm}
        onClose={() => !busy && setConfirm(false)}
        alert
        busy={busy}
        title={f ? tr("Delete {name}?", { name: f.name }) : tr("Delete fence?")}
        desc={tr("Every cow on this farm is checked again against the fences that remain. Its breach history stays in your alerts.")}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirm(false)} disabled={busy}>
              {tr("Keep it")}
            </button>
            <Btn className="btn-danger" busy={busy} onClick={remove}>
              {tr("Delete")}
            </Btn>
          </>
        }
      />
    </>
  );
}

export function GeofencePage() {
  const tr = useT();
  const { areaText, acresText, minutesText, plural } = useGeoFmt();
  const { ctx, scope } = useFarm();
  const { get, set } = useUrlState();
  const { data, error, reload } = useApi<FenceList>(qs("farm/fences", { farm: scope }));
  const [draft, setDraftState] = useState<DraftState | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [mapOk, setMapOk] = useState(mapsConfigured());
  const [fitReq, setFitReq] = useState<{ key: string; points: LatLng[] } | null>(null);
  const openId = Number(get("open")) || null;
  const drawing = draft !== null;
  const setD = useCallback((fn: (d: DraftState) => DraftState) => setDraftState((d) => (d ? fn(d) : d)), []);

  // Positions move: refresh every 30 s while the tab is visible and nothing is being drawn.
  useEffect(() => {
    if (drawing) return;
    const t = setInterval(() => document.visibilityState === "visible" && reload(), 30000);
    return () => clearInterval(t);
  }, [drawing, reload]);

  // Ctrl/Cmd+Z undoes the last corner while drawing.
  useEffect(() => {
    if (!drawing) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !(e.target as HTMLElement)?.closest?.("input,textarea,select")) {
        e.preventDefault();
        setD((x) => (x.undo.length ? { ...x, path: x.undo[x.undo.length - 1], undo: x.undo.slice(0, -1) } : x));
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawing, setD]);

  const fences = useMemo(() => data?.results ?? [], [data]);
  const breaches = useMemo(() => data?.breaches ?? [], [data]);
  const outside = useMemo(() => new Set(breaches.map((b) => b.cow.id)), [breaches]);
  const farms = ctx.farms;

  const shapes = useMemo<Shape[]>(
    () =>
      fences
        .filter((f) => !draft || f.id !== draft.editId)
        .map((f) => ({
          id: f.id,
          label: f.name,
          tone: draft ? "muted" : f.kind === "keep_out" ? "out" : "in",
          selected: f.id === openId,
          path: f.polygon || undefined,
          circle: f.polygon ? undefined : { center: f.centre, radius: circleRadius(f) },
          onClick: () => set({ open: f.id }, { resetPage: false }),
        })),
    [fences, draft, openId, set],
  );
  const dots = useMemo<Dot[]>(
    () =>
      (data?.positions ?? []).map((p) => {
        const name = p.cow.label || p.cow.tag;
        const out = outside.has(p.cow.id);
        return {
          id: p.cow.id,
          at: { lat: p.lat, lng: p.lng },
          tone: out ? "alert" : p.stale ? "stale" : "ok",
          pulse: !p.stale,
          label: p.stale ? tr("{name}, last seen {time} ago", { name, time: minutesText(p.age_min) }) : out ? tr("{name}, outside now", { name }) : name,
        };
      }),
    [data, outside, tr, minutesText],
  );

  // Frame everything the first time data arrives for this farm scope.
  const allKey = `all:${scope ?? "x"}:${data ? 1 : 0}`;
  useEffect(() => setFitReq(null), [allKey]);
  const fit = useMemo(() => {
    if (fitReq) return fitReq;
    const pts = fences.flatMap(fencePoints).concat((data?.positions ?? []).filter((p) => !p.stale).map((p) => ({ lat: p.lat, lng: p.lng })));
    return { key: allKey, points: pts };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allKey, fitReq]);
  useEffect(() => {
    const f = fences.find((x) => x.id === openId);
    if (f && !drawing) setFitReq({ key: `fence:${f.id}:${f.updated_at}`, points: fencePoints(f) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  const find = async (q: string) => {
    const p = await geocode(q).catch(() => null);
    if (p) setFitReq({ key: `find:${q}:${Date.now()}`, points: [p] });
    else toast.error(tr("We couldn't find that place. Try the nearest town."));
  };

  const start = (f?: Fence) => {
    const farm = f ? String(f.farm.id) : String(scope || (farms.length === 1 ? farms[0].id : ""));
    setErrs({});
    setDraftState({ editId: f?.id ?? null, farm, name: f?.name ?? "", kind: f?.kind ?? "keep_in", path: f?.polygon ?? [], undo: [] });
    set({ open: null }, { resetPage: false });
    if (f) setFitReq({ key: `edit:${f.id}:${Date.now()}`, points: fencePoints(f) });
    else {
      // A new farm with no fences yet: start the map at the farm's place name.
      const fm = farms.find((x) => String(x.id) === farm);
      const hasAny = fences.some((x) => String(x.farm.id) === farm);
      if (fm && !hasAny && fm.location) geocode(`${fm.location}, Pakistan`).then((p) => p && setFitReq({ key: `farm:${fm.id}:${Date.now()}`, points: [p] })).catch(() => null);
    }
  };

  const onMapClick = (p: LatLng) => {
    if (!drawing) return;
    setD((x) => (x.path.length >= MAX_CORNERS ? x : { ...x, path: [...x.path, p], undo: [...x.undo, x.path] }));
  };

  const save = async () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (!draft.editId && !draft.farm) e.farm = tr("Choose one of your farms.");
    if (!draft.name.trim()) e.name = tr("Give the fence a name.");
    const problem = shapeProblem(draft.path);
    if (problem) e.polygon = tr(problem, { n: MAX_CORNERS });
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const body = { name: draft.name.trim(), kind: draft.kind, polygon: draft.path.map((p) => ({ lat: +p.lat.toFixed(7), lng: +p.lng.toFixed(7) })), ...(draft.editId ? {} : { farm: Number(draft.farm) }) };
    try {
      const f = await api<Fence>(draft.editId ? `farm/fences/${draft.editId}` : "farm/fences", { method: draft.editId ? "PATCH" : "POST", body });
      toast.success(draft.editId ? tr("{name} updated", { name: f.name }) : tr("{name} saved. Cows are checked against it now.", { name: f.name }));
      setDraftState(null);
      reload();
      set({ open: f.id }, { resetPage: false });
    } catch (err) {
      if (err instanceof ConsoleError && Object.keys(err.fields).length) setErrs(err.fields);
      else toast.error(tr(err instanceof ConsoleError ? err.message : "Couldn't save the fence."));
    } finally {
      setBusy(false);
    }
  };

  const draftPath = draft?.path;
  const draftKind = draft?.kind;
  const mapDraft = useMemo(
    () => (draftPath ? { path: draftPath, tone: draftKind === "keep_out" ? ("out" as const) : ("in" as const), onChange: (path: LatLng[]) => setD((x) => ({ ...x, path, undo: [...x.undo, x.path] })) } : null),
    [draftPath, draftKind, setD],
  );

  const placed = data?.positions.filter((p) => !p.stale).length ?? 0;
  const sub = !data
    ? tr("Virtual fences for your fields")
    : breaches.length
      ? `${plural(fences.length, "fence")} · ${tr("{cows} outside now", { cows: plural(breaches.length, "cow") })}`
      : `${plural(fences.length, "fence")} · ${placed ? tr("{cows} on the map", { cows: plural(placed, "cow") }) : tr("no live positions")}`;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Geofencing")}</h1>
          <p className="muted">{sub}</p>
        </div>
        {mapOk && !drawing && farms.length > 0 && (
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => start()}>
              <Icon name="plus" size={16} />
              {tr("Draw a fence")}
            </button>
          </div>
        )}
      </div>

      {error && !data ? (
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      ) : (
        <div className={`frm-geo ${drawing ? "is-drawing" : ""}`}>
          <MapView
            label={drawing ? tr("Map. Tap to add a fence corner.") : tr("Map of your fences and cows")}
            satellite
            shapes={shapes}
            draft={mapDraft}
            dots={drawing ? [] : dots}
            fit={fit}
            onClick={onMapClick}
            onStatus={(ok) => {
              setMapOk(ok);
              if (!ok) setDraftState(null);
            }}
            fallback={
              <div className="frm-mapoff">
                <EmptyArt kind="foldmap" />
                <h2>{tr("The map isn't available")}</h2>
                <p className="muted">{tr("Fences, breaches and cow positions are still checked and listed here. Drawing a fence needs the map.")}</p>
              </div>
            }
          >
            {drawing && draft!.path.length === 0 && <div className="frm-map-tip">{tr("Tap the first corner of the field")}</div>}
          </MapView>

          <aside className="frm-geo-side" aria-label={drawing ? tr("Fence details") : tr("Fences and breaches")}>
            {drawing ? (
              <DrawPanel d={draft!} setD={setD} farms={farms} errs={errs} busy={busy} margin={data?.margin ?? 10} onSave={save} onCancel={() => setDraftState(null)} onFind={find} />
            ) : !data ? (
              <div className="card">
                <SkeletonRows rows={4} cols={2} />
              </div>
            ) : (
              <>
                {!data.collar_data && data.positions.length === 0 && (
                  <div className="alert alert-info">
                    <Icon name="info" size={16} />
                    <span>{tr("Collar positions aren't connected yet, so cows aren't on the map. Fences are saved and checked as soon as collars report.")}</span>
                  </div>
                )}
                {breaches.length > 0 && (
                  <section className="card frm-breaches" aria-labelledby="frm-br-h">
                    <div className="frm-side-h">
                      <h2 id="frm-br-h">{tr("Outside now")}</h2>
                      <span className="chip tone-alert">{breaches.length}</span>
                    </div>
                    <ul>
                      {breaches.map((b) => (
                        <li key={b.id} className={`sev-${b.severity}`}>
                          <span className="frm-br-dot" aria-hidden="true" />
                          <div className="frm-br-main">
                            <b>{b.cow.label || b.cow.tag}</b>
                            <span>{b.body}</span>
                            <small className="muted">{tr("For {time}", { time: minutesText(b.minutes_outside) })}</small>
                          </div>
                          {b.cow.id && (
                            <Link className="btn btn-secondary btn-sm" href={`/farm/cows?open=${b.cow.id}`} aria-label={tr("Open {name}", { name: b.cow.label || b.cow.tag })}>
                              {tr("Open")}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <section className="card frm-fences" aria-labelledby="frm-fn-h">
                  <div className="frm-side-h">
                    <h2 id="frm-fn-h">{tr("Fences")}</h2>
                    {fences.length > 0 && <span className="muted">{tr("{area} fenced", { area: areaText(fences.filter((f) => f.kind !== "keep_out").reduce((t, f) => t + f.area, 0)) })}</span>}
                  </div>
                  {farms.length === 0 ? (
                    <EmptyState art="paddock" title={tr("Add a farm first")} text={<>{tr("Fences belong to a farm.")} <Link className="frm-link" href="/farm/farms?new=1">{tr("Add your farm")}</Link>{tr(", then draw its fields here.")}</>} />
                  ) : fences.length === 0 ? (
                    <EmptyState art="paddock" title={tr("No fences yet")} text={tr("Draw one around each field. You'll get an alert when a collared cow leaves it or walks into a no-go zone.")} />
                  ) : (
                    <ul className="frm-fence-list">
                      {fences.map((f) => (
                        <li key={f.id}>
                          <button type="button" className={`frm-fence ${f.id === openId ? "on" : ""}`} onClick={() => set({ open: f.id }, { resetPage: false })}>
                            <span className={`frm-swatch ${f.kind === "keep_out" ? "out" : "in"}`} aria-hidden="true" />
                            <span className="frm-fence-main">
                              <b>{f.name}</b>
                              <span className="muted">
                                {[!scope && farms.length > 1 ? f.farm.name : null, f.kind === "keep_out" ? tr("No-go zone") : null, f.shape === "circle" ? tr("Circle from the app") : null].filter(Boolean).join(" · ") || acresText(f.area)}
                              </span>
                            </span>
                            <span className="frm-fence-n">
                              <b>{areaText(f.area)}</b>
                              <small className="muted">{f.cows_inside == null ? "" : f.kind === "keep_out" ? tr("{n} in zone", { n: f.cows_inside }) : tr("{n} inside", { n: f.cows_inside })}</small>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
          </aside>
        </div>
      )}

      <FenceDrawer
        id={drawing ? null : openId}
        canEdit={mapOk}
        onClose={() => set({ open: null }, { resetPage: false })}
        onEdit={(f) => start(f)}
        onDeleted={() => {
          set({ open: null }, { resetPage: false });
          reload();
        }}
      />
    </>
  );
}
