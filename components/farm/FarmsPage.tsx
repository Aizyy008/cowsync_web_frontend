"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { Btn, DataTable, EmptyState, Field, ImagePick, Modal, SkeletonRows, type Col } from "@/components/console/ui";
import { useApi, useUrlState } from "@/lib/console/hooks";
import { useFarm } from "./FarmShell";
import { FarmErrorState } from "./bits";
import { api, ConsoleError, type Farm } from "@/lib/farm/api";
import { useFmt, useT } from "@/lib/i18n/client";

/** A cover drawn from the farm's id (two seeded hills as contour lines), so each farm without a photo looks its own. */
function FarmCover({ id }: { id: number }) {
  const h = (i: number) => {
    const x = Math.sin(id * 12.9898 + i * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const W = 320;
  const H = 160;
  const hills = [0, 1].map((k) => ({ x: 60 + h(k) * 200, y: 70 + h(k + 2) * 50, s: 50 + h(k + 4) * 50, a: 0.7 + h(k + 6) * 0.5 }));
  const z = (x: number, y: number) => hills.reduce((t, p) => t + p.a * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (2 * p.s * p.s)), 0);
  // Rings around each hill at a few heights: radius where the Gaussian reaches that level.
  const rings = hills.flatMap((p, k) =>
    [0.2, 0.4, 0.6, 0.8].filter((lv) => lv < p.a).map((lv, j) => {
      const r = p.s * Math.sqrt(2 * Math.log(p.a / lv));
      return <ellipse key={`${k}-${j}`} cx={p.x} cy={p.y} rx={r * 1.2} ry={r * 0.7} fill="none" stroke={j === 0 ? "var(--art-mid)" : "var(--art-soft)"} strokeWidth={j === 0 ? 1.4 : 1} opacity={0.5 + j * 0.12} />;
    }),
  );
  const fy = 118 + h(9) * 20;
  return (
    <svg className="frm-farm-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {rings}
      <path d={`M0 ${fy} ` + Array.from({ length: 17 }, (_, k) => `L${k * 20} ${(fy - z(k * 20, fy) * 12).toFixed(1)}`).join(" ")} fill="none" stroke="var(--art-hay)" strokeWidth="1.6" strokeDasharray="7 5" />
    </svg>
  );
}

type Draft = { name: string; location: string; image: File | null };

function FarmForm({ open, farm, onClose, onSaved }: { open: boolean; farm: Farm | null; onClose: () => void; onSaved: (f: Farm) => void }) {
  const tr = useT();
  const [d, setD] = useState<Draft>({ name: "", location: "", image: null });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) {
      setD({ name: farm?.name || "", location: farm?.location || "", image: null });
      setErrs({});
    }
  }, [open, farm]);
  const save = async () => {
    const e: Record<string, string> = {};
    if (!d.name.trim()) e.name = tr("Farm name is required.");
    if (!d.location.trim()) e.location = tr("Location is required.");
    setErrs(e);
    if (Object.keys(e).length) return;
    const form = new FormData();
    form.set("name", d.name.trim());
    form.set("location", d.location.trim());
    if (d.image) form.set("image", d.image);
    setBusy(true);
    try {
      const f = await api<Farm>(farm ? `farm/farms/${farm.id}/` : "farm/farms/", { method: farm ? "PATCH" : "POST", form });
      toast.success(farm ? tr("Farm updated") : tr("Farm added"), { description: f.name });
      onSaved(f);
      onClose();
    } catch (err) {
      const x = err as ConsoleError;
      if (Object.keys(x.fields || {}).length) setErrs(x.fields);
      else toast.error(tr(x.message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={farm ? tr("Edit farm") : tr("Add a farm")}
      desc={farm ? farm.name : tr("Its name and where it is. You can add cows to it next.")}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={() => void save()}>
            {farm ? tr("Save changes") : tr("Add farm")}
          </Btn>
        </>
      }
    >
      <form
        className="form-grid"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <Field label={tr("Farm name")} required full error={errs.name}>
          {(id, desc) => <input id={id} className={`input${errs.name ? " is-invalid" : ""}`} aria-describedby={desc} value={d.name} maxLength={200} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder={tr("e.g. Barakah Dairy Farm")} data-autofocus />}
        </Field>
        <Field label={tr("Location")} required full error={errs.location} hint={tr("Town or area, so you can tell your farms apart")}>
          {(id, desc) => <input id={id} className={`input${errs.location ? " is-invalid" : ""}`} aria-describedby={desc} value={d.location} maxLength={500} onChange={(e) => setD({ ...d, location: e.target.value })} placeholder={tr("e.g. Chak Shahzad, Islamabad")} />}
        </Field>
        <ImagePick label={tr("Photo (optional)")} value={d.image} current={farm?.image_url} error={errs.image} onChange={(f, err) => (setD({ ...d, image: f }), setErrs({ ...errs, image: err || "" }))} />
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function DeleteFarm({ farm, onClose, onDeleted }: { farm: Farm | null; onClose: () => void; onDeleted: () => void }) {
  const tr = useT();
  const f = useFmt();
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setTyped("");
    setErr("");
  }, [farm]);
  if (!farm) return null;
  const match = typed.trim().toLowerCase() === farm.name.trim().toLowerCase();
  const del = async () => {
    if (!match) return setErr(tr("Type the farm's name exactly as shown."));
    setBusy(true);
    try {
      await api(`farm/farms/${farm.id}/?confirm=${encodeURIComponent(typed.trim())}`, { method: "DELETE" });
      toast.success(tr("Farm deleted"), { description: farm.name });
      onDeleted();
      onClose();
    } catch (e) {
      const x = e as ConsoleError;
      setErr(tr(x.fields?.confirm || x.message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open
      alert
      size="sm"
      onClose={onClose}
      busy={busy}
      title={tr("Delete {name}?", { name: farm.name })}
      desc={tr("This can't be undone.")}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {tr("Keep farm")}
          </button>
          <Btn busy={busy} className="btn-danger" onClick={() => void del()} disabled={!match}>
            {tr("Delete farm")}
          </Btn>
        </>
      }
    >
      <div className="alert alert-bad">
        <Icon name="alert" size={18} />
        <div>
          <b>{tr("Everything on this farm goes with it")}</b>
          <p>
            {/* One sentence per case, so Urdu keeps its own word order. */}
            {farm.cows && farm.fences
              ? tr("{cows}, their milk records, health findings and collar links and {fences} will be deleted.", { cows: f.plural(farm.cows, "cow"), fences: f.plural(farm.fences, "geofence") })
              : farm.cows
                ? tr("{cows}, their milk records, health findings and collar links will be deleted.", { cows: f.plural(farm.cows, "cow") })
                : farm.fences
                  ? tr("Its records and {fences} will be deleted.", { fences: f.plural(farm.fences, "geofence") })
                  : tr("Its records will be deleted.")}
          </p>
        </div>
      </div>
      <Field label={tr("Type “{name}” to confirm", { name: farm.name })} error={err}>
        {(id, desc) => (
          <input
            id={id}
            className={`input${err ? " is-invalid" : ""}`}
            aria-describedby={desc}
            value={typed}
            autoComplete="off"
            onChange={(e) => (setTyped(e.target.value), setErr(""))}
            onKeyDown={(e) => e.key === "Enter" && void del()}
            data-autofocus
          />
        )}
      </Field>
    </Modal>
  );
}

export default function FarmsPage() {
  const tr = useT();
  const fm = useFmt();
  const plural = fm.plural;
  const litresText = fm.litres;
  const { refresh: refreshCtx } = useFarm();
  const { get, set } = useUrlState();
  const view = get("view", "cards") === "table" ? "table" : "cards";
  const { data, error, loading, reload } = useApi<{ results: Farm[] }>("farm/farms/");
  const [form, setForm] = useState<{ open: boolean; farm: Farm | null }>({ open: false, farm: null });
  const [del, setDel] = useState<Farm | null>(null);
  const farms = data?.results || [];

  // Deep links: ?new=1 opens the form, ?open=<id> opens that farm for editing.
  const openId = Number(get("open")) || 0;
  const wantsNew = get("new") === "1";
  useEffect(() => {
    if (wantsNew) setForm({ open: true, farm: null });
  }, [wantsNew]);
  useEffect(() => {
    if (!openId || !data) return;
    const f = data.results.find((x) => x.id === openId);
    if (f) setForm({ open: true, farm: f });
  }, [openId, data]);
  const closeForm = () => {
    setForm({ open: false, farm: null });
    if (wantsNew || openId) set({ new: null, open: null });
  };
  const changed = () => {
    reload();
    refreshCtx();
  };

  const totalCows = farms.reduce((t, f) => t + f.cows, 0);
  const cols: Col<Farm>[] = [
    {
      key: "name",
      head: tr("Farm"),
      cell: (f) => (
        <div className="frm-cowcell">
          {f.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="adm-thumb" src={f.image_url} alt="" loading="lazy" />
          ) : (
            <span className="adm-thumb none tone-herd" aria-hidden="true">
              <Icon name="farm" size={18} />
            </span>
          )}
          <div>
            <b>{f.name}</b>
            <span className="small muted">{f.location}</span>
          </div>
        </div>
      ),
    },
    { key: "cows", head: tr("Cows"), className: "r", cell: (f) => <span className="frm-num">{fm.num(f.cows)}</span> },
    { key: "milk", head: tr("Milk this month"), className: "r", cell: (f) => <span className="frm-num">{litresText(f.milk_this_month)}</span> },
    { key: "fences", head: tr("Fences"), className: "r", cell: (f) => <span className="frm-num">{fm.num(f.fences)}</span> },
    { key: "added", head: tr("Added"), cell: (f) => <span className="nowrap">{fm.date(f.created_at)}</span> },
    {
      key: "act",
      head: "",
      className: "r",
      cell: (f) => (
        <div className="adm-row-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm({ open: true, farm: f })} aria-label={tr("Edit {name}", { name: f.name })}>
            <Icon name="pen" size={15} />
            {tr("Edit")}
          </button>
          <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setDel(f)} aria-label={tr("Delete {name}", { name: f.name })}>
            <Icon name="trash" size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Farms")}</h1>
          <p className="muted">{data ? `${plural(farms.length, "farm")} · ${plural(totalCows, "cow")}` : tr("Your farms and what's on them")}</p>
        </div>
        <div className="actions">
          {farms.length > 0 && (
            <div className="seg3" role="radiogroup" aria-label={tr("Layout")} style={{ width: "auto" }}>
              {(["cards", "table"] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={view === v} className={view === v ? "on" : ""} onClick={() => set({ view: v === "cards" ? null : v }, { resetPage: false })}>
                  <Icon name={v === "cards" ? "grid" : "menu"} size={15} />
                  <span className="sr">{v === "cards" ? tr("Cards") : tr("Table")}</span>
                </button>
              ))}
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={() => setForm({ open: true, farm: null })}>
            <Icon name="plus" size={16} />
            {tr("Add a farm")}
          </button>
        </div>
      </div>

      {error && !data ? (
        <div className="card">
          <FarmErrorState error={error} onRetry={reload} />
        </div>
      ) : !data ? (
        <div className="card">
          <SkeletonRows rows={3} cols={4} />
        </div>
      ) : farms.length === 0 ? (
        <div className="card">
          <EmptyState art="pasture" title={tr("No farms yet")} text={tr("Add a farm with its name and location. Cows, milk records and fences all belong to a farm.")} />
        </div>
      ) : view === "cards" ? (
        <div className="frm-farms">
          {farms.map((f) => (
            <article key={f.id} className="card frm-farm" aria-labelledby={`frm-farm-${f.id}`}>
              {f.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="frm-farm-img" src={f.image_url} alt="" loading="lazy" />
              ) : (
                <FarmCover id={f.id} />
              )}
              <div className="frm-farm-b">
                <div>
                  <h3 id={`frm-farm-${f.id}`}>{f.name}</h3>
                  <div className="frm-farm-loc">
                    <Icon name="pin" size={14} />
                    <span>{f.location}</span>
                  </div>
                </div>
                <dl>
                  <div>
                    <dt>{tr("Cows")}</dt>
                    <dd>{fm.num(f.cows)}</dd>
                  </div>
                  <div>
                    <dt>{tr("Milk this month")}</dt>
                    <dd>{litresText(f.milk_this_month)}</dd>
                  </div>
                  <div>
                    <dt>{tr("Fences")}</dt>
                    <dd>{fm.num(f.fences)}</dd>
                  </div>
                </dl>
                <div className="actions">
                  <Link className="btn btn-secondary btn-sm" href={`/farm/cows?farm=${f.id}`}>
                    <Icon name="cow" size={15} />
                    {tr("View cows")}
                  </Link>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm({ open: true, farm: f })} aria-label={tr("Edit {name}", { name: f.name })}>
                    <Icon name="pen" size={15} />
                    {tr("Edit")}
                  </button>
                  <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setDel(f)} aria-label={tr("Delete {name}", { name: f.name })} style={{ marginInlineStart: "auto" }}>
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="card">
          <DataTable
            rows={farms}
            cols={cols}
            label={tr("Your farms")}
            onOpen={(f) => setForm({ open: true, farm: f })}
            title={(f) => f.name}
            sub={(f) => `${f.location} · ${plural(f.cows, "cow")}`}
            trail={(f) => <span className="frm-num small">{litresText(f.milk_this_month)}</span>}
          />
        </div>
      )}
      {loading && data && (
        <span className="sr" role="status">
          {tr("Updating")}
        </span>
      )}
      <FarmForm open={form.open} farm={form.farm} onClose={closeForm} onSaved={changed} />
      <DeleteFarm farm={del} onClose={() => setDel(null)} onDeleted={changed} />
    </>
  );
}
