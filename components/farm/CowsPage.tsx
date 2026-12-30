"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import EmptyArt from "@/components/console/EmptyArt";
import { Btn, DataTable, Drawer, EmptyState, Field, ImagePick, Modal, Pager, SearchBox, SkeletonRows, type Col } from "@/components/console/ui";
import { qs, useApi, useToday, useUrlState } from "@/lib/console/hooks";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { ALERT_ICON, ALERT_TONE, api, ConsoleError, type Cow, type CowDetail, type CowPage } from "@/lib/farm/api";
import { useFarm } from "./FarmShell";
import { CollarBadge, CowThumb, FarmErrorState, HealthChip, localDay } from "./bits";
import CowCollar from "./CowCollar";
import LactationChart from "./LactationChart";

// Stored in English (the value the server keeps); shown through tr() where a breed is displayed.
const BREEDS = [tk("Sahiwal"), tk("Cholistani"), tk("Red Sindhi"), tk("Tharparkar"), tk("Dhanni"), tk("Holstein Friesian"), tk("Jersey"), tk("Jersey cross"), tk("Friesian cross"), tk("Achai"), tk("Lohani")];
const SORTS = [
  { v: "-tag", label: tk("Newest first") },
  { v: "tag", label: tk("Oldest first") },
  { v: "-weight", label: tk("Heaviest first") },
  { v: "age", label: tk("Youngest first") },
  { v: "-age", label: tk("Oldest by age") },
  { v: "breed", label: tk("Breed A to Z") },
];

type Draft = { farm: string; name: string; breed: string; age: string; weight: string; entry_date: string; health: "healthy" | "unhealthy"; image: File | null };

function CowForm({ open, cow, onClose, onSaved }: { open: boolean; cow: Cow | null; onClose: () => void; onSaved: (c: Cow) => void }) {
  const tr = useT();
  const { ctx, scope } = useFarm();
  const blank = (): Draft => ({ farm: String(scope || (ctx.farms.length === 1 ? ctx.farms[0].id : "")), name: "", breed: "", age: "", weight: "", entry_date: localDay(), health: "healthy", image: null });
  const [d, setD] = useState<Draft>(blank);
  const today = useToday(); // the date picker's limit, in the farmer's own calendar (see useToday)
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    setErrs({});
    setD(
      cow
        ? { farm: String(cow.farm.id), name: cow.name, breed: cow.breed, age: String(cow.age), weight: String(cow.weight), entry_date: cow.entry_date?.slice(0, 10) || localDay(), health: cow.health, image: null }
        : blank(),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, cow]);
  const up = (k: keyof Draft, v: string | File | null) => {
    setD((p) => ({ ...p, [k]: v }));
    setErrs((e) => ({ ...e, [k]: "" }));
  };
  const save = async () => {
    const e: Record<string, string> = {};
    if (!d.farm) e.farm = tr("Choose one of your farms.");
    if (!d.breed.trim()) e.breed = tr("Breed is required.");
    const age = Number(d.age);
    if (d.age === "" || !Number.isInteger(age) || age < 0 || age > 30) e.age = tr("Age must be a whole number from 0 to 30 years.");
    const w = Number(d.weight);
    if (d.weight === "" || !Number.isFinite(w) || w < 20 || w > 1500) e.weight = tr("Weight must be between 20 and 1500 kg.");
    if (d.entry_date && d.entry_date > localDay()) e.entry_date = tr("The entry date can't be in the future.");
    setErrs(e);
    if (Object.keys(e).length) return;
    const form = new FormData();
    form.set("farm", d.farm);
    form.set("name", d.name.trim());
    form.set("breed", d.breed.trim());
    form.set("age", String(age));
    form.set("weight", String(w));
    form.set("entry_date", d.entry_date);
    form.set("health", d.health);
    if (d.image) form.set("image", d.image);
    setBusy(true);
    try {
      const c = await api<Cow>(cow ? `farm/cows/${cow.id}/` : "farm/cows/", { method: cow ? "PATCH" : "POST", form });
      toast.success(cow ? tr("Cow updated") : tr("Cow added"), { description: c.label });
      onSaved(c);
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
      title={cow ? tr("Edit {name}", { name: cow.tag }) : tr("Add a cow")}
      desc={cow ? cow.label : tr("Her tag is given when you save, like CS-0042.")}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={() => void save()}>
            {cow ? tr("Save changes") : tr("Add cow")}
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
        <Field label={tr("Farm")} required error={errs.farm}>
          {(id, desc) => (
            <select id={id} className={`select${errs.farm ? " is-invalid" : ""}`} aria-describedby={desc} value={d.farm} onChange={(e) => up("farm", e.target.value)} data-autofocus>
              <option value="">{tr("Choose a farm")}</option>
              {ctx.farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={tr("Name")} error={errs.name} hint={tr("Optional, e.g. Noori")}>
          {(id, desc) => <input id={id} className={`input${errs.name ? " is-invalid" : ""}`} aria-describedby={desc} value={d.name} maxLength={60} onChange={(e) => up("name", e.target.value)} />}
        </Field>
        <Field label={tr("Breed")} required error={errs.breed}>
          {(id, desc) => (
            <>
              <input id={id} className={`input${errs.breed ? " is-invalid" : ""}`} aria-describedby={desc} value={d.breed} maxLength={100} list="frm-breeds" onChange={(e) => up("breed", e.target.value)} autoComplete="off" />
              <datalist id="frm-breeds">
                {BREEDS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field label={tr("Health")} error={errs.health}>
          {(id) => (
            <div className="seg3" role="radiogroup" id={id} aria-label={tr("Health")}>
              {(["healthy", "unhealthy"] as const).map((h) => (
                <button key={h} type="button" role="radio" aria-checked={d.health === h} className={d.health === h ? "on" : ""} onClick={() => up("health", h)}>
                  {h === "healthy" ? tr("Healthy") : tr("Unhealthy")}
                </button>
              ))}
            </div>
          )}
        </Field>
        <Field label={tr("Age (years)")} required error={errs.age}>
          {(id, desc) => <input id={id} type="number" inputMode="numeric" min={0} max={30} step={1} className={`input${errs.age ? " is-invalid" : ""}`} aria-describedby={desc} value={d.age} onChange={(e) => up("age", e.target.value)} />}
        </Field>
        <Field label={tr("Weight (kg)")} required error={errs.weight}>
          {(id, desc) => <input id={id} type="number" inputMode="decimal" min={20} max={1500} step="0.1" className={`input${errs.weight ? " is-invalid" : ""}`} aria-describedby={desc} value={d.weight} onChange={(e) => up("weight", e.target.value)} />}
        </Field>
        <Field label={tr("Joined the herd")} error={errs.entry_date}>
          {(id, desc) => <input id={id} type="date" max={today || undefined} className={`input${errs.entry_date ? " is-invalid" : ""}`} aria-describedby={desc} value={d.entry_date} onChange={(e) => up("entry_date", e.target.value)} />}
        </Field>
        <ImagePick label={tr("Photo (optional)")} value={d.image} current={cow?.image_url} error={errs.image} onChange={(f, err) => (up("image", f), setErrs((x) => ({ ...x, image: err || "" })))} />
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function CowDrawer({ id, onClose, onEdit, onChanged }: { id: number | null; onClose: () => void; onEdit: (c: Cow) => void; onChanged: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const { data: c, error, reload } = useApi<CowDetail>(id ? `farm/cows/${id}/` : null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const cow = c && c.id === id ? c : null;
  const del = async () => {
    if (!cow) return;
    setBusy(true);
    try {
      await api(`farm/cows/${cow.id}/`, { method: "DELETE" });
      toast.success(tr("Cow deleted"), { description: cow.label });
      setConfirm(false);
      onChanged();
      onClose();
    } catch (e) {
      toast.error(tr((e as ConsoleError).message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Drawer
        open={!!id}
        onClose={onClose}
        label={cow ? tr("{name} details", { name: cow.label }) : tr("Cow details")}
        footer={
          cow && (
            <>
              <button type="button" className="btn btn-soft-danger" onClick={() => setConfirm(true)}>
                <Icon name="trash" size={16} />
                {tr("Delete")}
              </button>
              <Link className="btn btn-secondary" href={`/farm/milk?cow=${encodeURIComponent(cow.tag)}`}>
                <Icon name="milk" size={16} />
                {tr("Milk history")}
              </Link>
              <button type="button" className="btn btn-primary" onClick={() => onEdit(cow)}>
                <Icon name="pen" size={16} />
                {tr("Edit")}
              </button>
            </>
          )
        }
      >
        {error && !cow ? (
          <FarmErrorState error={error} onRetry={reload} />
        ) : !cow ? (
          <SkeletonRows rows={5} cols={2} />
        ) : (
          <>
            <div className="adm-dhead">
              {cow.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="frm-photo" src={cow.image_url} alt="" />
              ) : (
                <CowThumb cow={cow} size={64} />
              )}
              <div style={{ minWidth: 0 }}>
                <h2>{cow.label}</h2>
                <div className="chips">
                  <HealthChip health={cow.health} />
                  <CollarBadge collar={cow.collar} pill />
                </div>
              </div>
            </div>
            <dl className="frm-kv">
              <div>
                <dt>{tr("Farm")}</dt>
                <dd>{cow.farm.name}</dd>
              </div>
              <div>
                <dt>{tr("Breed")}</dt>
                <dd>{tr(cow.breed)}</dd>
              </div>
              <div>
                <dt>{tr("Age")}</dt>
                <dd>{fm.plural(cow.age, "year")}</dd>
              </div>
              <div>
                <dt>{tr("Weight")}</dt>
                <dd>{fm.num(cow.weight, 1)} {tr("kg")}</dd>
              </div>
              <div>
                <dt>{tr("Joined")}</dt>
                <dd>{fm.date(cow.entry_date)}</dd>
              </div>
              <div>
                <dt>{tr("Milk per day")}</dt>
                <dd>{cow.milk_per_day == null ? tr("No records this week") : fm.litres(cow.milk_per_day)}</dd>
              </div>
            </dl>

            <CowCollar cow={cow} onChanged={() => (reload(), onChanged())} />

            {cow.alerts.length > 0 && (
              <section className="adm-sec" aria-label={tr("Open alerts")}>
                <h4>{tr("Open alerts")}</h4>
                <ul className="frm-ul">
                  {cow.alerts.map((a) => (
                    <li key={a.id}>
                      <span className={`thumb ${ALERT_TONE[a.kind]}`} style={{ background: "var(--t-bg)", color: "var(--t)" }}>
                        <Icon name={ALERT_ICON[a.kind]} size={16} />
                      </span>
                      <span>
                        <b style={{ display: "block" }}>{a.title}</b>
                        <span className="small muted">{a.body}</span>
                      </span>
                      <span className="small muted">{fm.when(a.updated_at || a.created_at)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="adm-sec" aria-labelledby="frm-cow-milk">
              <h4 id="frm-cow-milk">{tr("Milk, last 90 days")}</h4>
              {cow.milk_90d.length === 0 ? (
                <p className="muted small">{tr("No milk recorded for {tag} in the last 90 days.", { tag: cow.tag })}</p>
              ) : (
                <>
                  <LactationChart points={cow.milk_90d} curve={cow.lactation} />
                  <div className="frm-legend" style={{ marginTop: 8 }}>
                    <span>
                      <i style={{ background: "var(--art-soft)" }} />
                      {tr("Recorded")}
                    </span>
                    {cow.lactation && (
                      <span>
                        <i style={{ background: "var(--art-hay)" }} />
                        {tr("Expected (lactation curve)")}
                      </span>
                    )}
                  </div>
                </>
              )}
              {cow.lactation ? (
                <p className="small muted" style={{ marginTop: 8 }}>
                  {tr("Peak around day {peak} of the lactation. Expected over 305 days: about {litres}. Fitted from {n} days of records.", { peak: cow.lactation.peak_day, litres: fm.litres(Math.round(cow.lactation.expected_305)), n: cow.lactation.days_recorded })}
                </p>
              ) : (
                cow.milk_90d.length > 0 && (
                  <div className="empty" style={{ padding: "12px 0 0", gap: 4 }}>
                    <EmptyArt kind="curve" />
                    <p className="small muted">{tr("The expected-yield line appears once {tag} has at least 14 days of milk records that follow a lactation shape.", { tag: cow.tag })}</p>
                  </div>
                )
              )}
            </section>

            <section className="adm-sec" aria-labelledby="frm-cow-find">
              <h4 id="frm-cow-find">{tr("Health findings")}</h4>
              {cow.findings.length === 0 ? (
                <p className="muted small">{tr("No disease findings for {tag}.", { tag: cow.tag })}</p>
              ) : (
                <ul className="frm-ul">
                  {cow.findings.map((f) => (
                    <li key={f.id}>
                      <span className="thumb tone-alert" style={{ background: "var(--t-bg)", color: "var(--t)" }}>
                        <Icon name="shield" size={16} />
                      </span>
                      <span>
                        <b style={{ display: "block" }}>{tr(f.disease)}</b>
                        <span className="small muted">
                          {f.severity ? `${tr(f.severity)} · ` : ""}
                          {fm.date(f.detected_at)}
                        </span>
                      </span>
                      <span className={`chip ${f.status === "open" ? "chip-warn" : "chip-ok"}`}>{f.status === "open" ? tr("Open") : tr("Resolved")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </Drawer>
      <Modal
        open={confirm && !!cow}
        alert
        size="sm"
        onClose={() => setConfirm(false)}
        busy={busy}
        title={cow ? tr("Delete {name}?", { name: cow.tag }) : tr("Delete cow?")}
        desc={tr("This can't be undone.")}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirm(false)} disabled={busy}>
              {tr("Keep her")}
            </button>
            <Btn busy={busy} className="btn-danger" onClick={() => void del()}>
              {tr("Delete cow")}
            </Btn>
          </>
        }
      >
        <p>{tr("Her milk records, health findings and collar link are deleted with her.")}</p>
      </Modal>
    </>
  );
}

export default function CowsPage() {
  const tr = useT();
  const fm = useFmt();
  const { ctx, scope, refresh: refreshCtx } = useFarm();
  const { get, set } = useUrlState();
  const q = get("q");
  const health = get("health");
  const farm = get("farm") || (scope ? String(scope) : "");
  const sort = get("sort", "-tag");
  const page = Number(get("page", "1")) || 1;
  const { data, error, loading, reload } = useApi<CowPage>(qs("farm/cows/", { q, health, farm, sort, page }));
  const [form, setForm] = useState<{ open: boolean; cow: Cow | null }>({ open: false, cow: null });
  const openId = Number(get("open")) || null;
  const [stamp, setStamp] = useState(0); // bumps after an edit so the open drawer loads the saved cow

  const wantsNew = get("new") === "1";
  useEffect(() => {
    if (wantsNew) setForm({ open: true, cow: null });
  }, [wantsNew]);
  const changed = () => {
    reload();
    refreshCtx();
  };
  const filtered = !!(q || health);
  const counts = data?.counts;

  const cols: Col<Cow>[] = [
    {
      key: "cow",
      head: tr("Cow"),
      cell: (c) => (
        <button type="button" className="adm-cellbtn frm-cowcell" onClick={() => set({ open: c.id }, { resetPage: false })} aria-label={tr("Open {name}", { name: c.label })}>
          <CowThumb cow={c} />
          <div>
            <b>{c.tag}</b>
            <span className="small muted">{c.name ? `${c.name} · ${tr(c.breed)}` : tr(c.breed)}</span>
          </div>
        </button>
      ),
    },
    ...(ctx.farms.length > 1 && !farm ? [{ key: "farm", head: tr("Farm"), cell: (c: Cow) => c.farm.name }] : []),
    // Age and weight leave the table up to 1100 px wide (tablets): the row did not fit and scrolled sideways. Both stay
    // in the cow's drawer.
    // { key: "age", head: tr("Age"), cell: (c) => <span className="nowrap">{fm.plural(c.age, "yr", "yrs")}</span> },
    { key: "age", head: tr("Age"), className: "adm-hide-md", cell: (c) => <span className="nowrap">{fm.plural(c.age, "yr", "yrs")}</span> },
    { key: "weight", head: tr("Weight"), className: "r adm-hide-md", cell: (c) => <span className="frm-num nowrap">{fm.num(c.weight, 1)} {tr("kg")}</span> },
    { key: "milk", head: tr("Milk per day"), className: "r", cell: (c) => <span className="frm-num nowrap">{c.milk_per_day == null ? "–" : fm.litres(c.milk_per_day)}</span> },
    { key: "health", head: tr("Health"), cell: (c) => <HealthChip health={c.health} /> },
    { key: "collar", head: tr("Collar"), cell: (c) => <CollarBadge collar={c.collar} /> },
  ];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Cows")}</h1>
          <p className="muted">{counts ? `${fm.plural(counts.all, "cow")} · ${tr("{n} healthy", { n: fm.num(counts.healthy) })}` : tr("Your herd across your farms")}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setForm({ open: true, cow: null })} disabled={!ctx.farms.length}>
            <Icon name="plus" size={16} />
            {tr("Add a cow")}
          </button>
        </div>
      </div>

      {!ctx.farms.length ? (
        <div className="card">
          <EmptyState
            art="pasture"
            title={tr("Add a farm first")}
            text={tr("Every cow belongs to a farm. Add your farm, then come back to add cows.")}
            action={
              <Link className="btn btn-secondary" href="/farm/farms?new=1">
                {tr("Go to farms")}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="card">
          <div className="toolbar">
            <SearchBox value={q} onChange={(v) => set({ q: v })} placeholder={tr("Tag, name, breed or farm")} label={tr("Search cows")} />
            <div className="frm-tabs" role="group" aria-label={tr("Health")}>
              {[
                { v: "", label: tr("All"), n: counts?.all },
                { v: "healthy", label: tr("Healthy"), n: counts?.healthy },
                { v: "unhealthy", label: tr("Unhealthy"), n: counts?.unhealthy },
              ].map((t) => (
                <button key={t.v} type="button" className={`chipbtn${health === t.v ? " on" : ""}`} aria-pressed={health === t.v} onClick={() => set({ health: t.v })}>
                  {t.label}
                  {t.n != null && <span className="frm-num"> {t.n}</span>}
                </button>
              ))}
            </div>
            <div className="adm-tool-end">
              {ctx.farms.length > 1 && (
                <select className="select" aria-label={tr("Farm")} value={farm} onChange={(e) => set({ farm: e.target.value })}>
                  <option value="">{tr("All farms")}</option>
                  {ctx.farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              )}
              <select className="select" aria-label={tr("Sort")} value={sort} onChange={(e) => set({ sort: e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s.v} value={s.v}>
                    {tr(s.label)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {error && !data ? (
            <FarmErrorState error={error} onRetry={reload} />
          ) : !data ? (
            <SkeletonRows rows={6} cols={5} />
          ) : data.results.length === 0 ? (
            filtered ? (
              <EmptyState
                art="hoofprints"
                title={tr("No cows match")}
                text={tr("Try another tag, name or breed, or clear the filters.")}
                action={
                  <button type="button" className="btn btn-secondary" onClick={() => set({ q: null, health: null })}>
                    {tr("Clear filters")}
                  </button>
                }
              />
            ) : (
              <EmptyState art="herd" title={tr("No cows here yet")} text={tr("Add your cows with their breed, age and weight. Each gets a tag like CS-0042 for milk records and collars.")} />
            )
          ) : (
            <>
              <DataTable
                rows={data.results}
                cols={cols}
                label={tr("Cows")}
                onOpen={(c) => set({ open: c.id }, { resetPage: false })}
                lead={(c) => <CowThumb cow={c} />}
                title={(c) => (c.name ? `${c.tag} · ${c.name}` : c.tag)}
                sub={(c) => `${tr(c.breed)} · ${fm.plural(c.age, "yr", "yrs")} · ${c.milk_per_day == null ? tr("no milk this week") : tr("{amount}/day", { amount: fm.litres(c.milk_per_day) })}`}
                trail={(c) => <HealthChip health={c.health} />}
              />
              <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("cows")} onPage={(p) => set({ page: p }, { resetPage: false })} />
            </>
          )}
        </div>
      )}
      {loading && data && (
        <span className="sr" role="status">
          {tr("Updating")}
        </span>
      )}
      <CowDrawer key={stamp} id={openId} onClose={() => set({ open: null }, { resetPage: false })} onEdit={(c) => setForm({ open: true, cow: c })} onChanged={changed} />
      <CowForm
        open={form.open}
        cow={form.cow}
        onClose={() => {
          setForm({ open: false, cow: null });
          if (wantsNew) set({ new: null }, { resetPage: false });
        }}
        onSaved={() => {
          changed();
          setStamp((n) => n + 1);
        }}
      />
    </>
  );
}
