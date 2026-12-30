"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type CollarUnit, type Device, type Page, type Plan } from "@/lib/admin/api";
// import { fmtNum, fmtRs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { Btn, DataTable, EmptyState, ErrorState, Field, Input, Modal, SkeletonRows } from "../ui";
import CollarsTab from "./CollarsTab";

const PLAN_NAMES = [
  { value: "BP", label: tk("Basic") },
  { value: "SP", label: tk("Standard") },
  { value: "GP", label: tk("Gold") },
  { value: "PP", label: tk("Platinum") },
];
const STATUS = [
  { value: "A", label: tk("Active") },
  { value: "I", label: tk("Inactive") },
  { value: "R", label: tk("Expired") },
];
// const statusChip = (s: string, name: string) => <span className={`chip ${s === "A" ? "chip-ok" : s === "R" ? "chip-bad" : ""}`}>{name}</span>;
const statusChip = (s: string, name: string) => <span className={`chip ${s === "A" ? "chip-ok" : s === "R" ? "chip-bad" : ""}`}>{name}</span>; // name arrives translated

type PlanForm = { plan: string; price: string; duration: string; status: string; device: string };

function PlanDialog({ open, editing, devices, onClose, onSaved }: { open: boolean; editing: Plan | null; devices: Device[]; onClose: () => void; onSaved: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const blank: PlanForm = { plan: "", price: "", duration: "M", status: "A", device: "" };
  const [f, setF] = useState<PlanForm>(blank);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (!open) return;
    setF(editing ? { plan: editing.plan, price: String(editing.price), duration: editing.duration, status: editing.status, device: String(editing.device.id) } : { ...blank, device: devices[0] ? String(devices[0].id) : "" });
    setErrs({});
    setTop("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);
  const set = (k: keyof PlanForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => (setF({ ...f, [k]: e.target.value }), setErrs({ ...errs, [k]: "" }));
  const submit = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!f.plan) e.plan = tk("Choose a plan name.");
      if (!/^\d{1,9}$/.test(f.price.trim())) e.price = tk("Enter the price in rupees, like 20000.");
      if (!f.device) e.device = tk("Choose the collar this plan includes.");
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        await api(editing ? `admin/plans/${editing.id}/` : "admin/plans/", { method: editing ? "PATCH" : "POST", body: { ...f, price: f.price.trim() } });
        toast.success(editing ? tr("Plan saved") : tr("Plan added"), { description: tr("Recorded in the audit log.") });
        onSaved();
      } catch (x) {
        const a = x as AdminError;
        setErrs(a.fields);
        setTop(Object.keys(a.fields).length ? "" : a.message);
      }
    });
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={editing ? tr("Edit {name}", { name: tr(editing.plan_name) }) : tr("New plan")}
      desc={editing ? (editing.subscribers ? tr(editing.subscribers === 1 ? "{n} farmer is on this plan." : "{n} farmers are on this plan.", { n: fm.num(editing.subscribers) }) : tr("Nobody is on this plan yet.")) : tr("Plans show on the pricing page and in the app.")}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={submit}>
            {editing ? tr("Save plan") : tr("Add plan")}
          </Btn>
        </>
      }
    >
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{tr(top)}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        <Field label={tr("Plan")} required error={errs.plan}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.plan} onChange={set("plan")}>
              <option value="">{tr("Select…")}</option>
              {PLAN_NAMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {tr(o.label)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={tr("Price (Rs)")} required error={errs.price}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.price} inputMode="numeric" maxLength={9} value={f.price} onChange={set("price")} placeholder={tr("e.g. 20000")} dir="ltr" />}
        </Field>
        <Field label={tr("Billing")} error={errs.duration}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.duration} onChange={set("duration")}>
              <option value="M">{tr("Monthly")}</option>
              <option value="Y">{tr("Yearly")}</option>
            </select>
          )}
        </Field>
        <Field label={tr("Status")} error={errs.status}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.status} onChange={set("status")}>
              {STATUS.map((o) => (
                <option key={o.value} value={o.value}>
                  {tr(o.label)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={tr("Collar")} required full error={errs.device} hint={devices.length ? undefined : tk("Add an IoT device first, on the IoT devices tab.")}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.device} onChange={set("device")} disabled={!devices.length}>
              <option value="">{tr("Select…")}</option>
              {devices.map((dv) => (
                <option key={dv.id} value={dv.id}>
                  {dv.name} · {fm.rs(dv.price)}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
    </Modal>
  );
}

function DeviceDialog({ open, editing, onClose, onSaved }: { open: boolean; editing: Device | null; onClose: () => void; onSaved: () => void }) {
  const tr = useT();
  const [f, setF] = useState({ sensor_type: "", sensor_working: "", device_price: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (!open) return;
    setF(editing ? { sensor_type: editing.name, sensor_working: editing.measures, device_price: String(editing.price) } : { sensor_type: "", sensor_working: "", device_price: "" });
    setErrs({});
    setTop("");
  }, [open, editing]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => (setF({ ...f, [k]: e.target.value }), setErrs({ ...errs, [k]: "" }));
  const submit = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!f.sensor_type.trim()) e.sensor_type = tk("Enter the device name.");
      if (!f.sensor_working.trim()) e.sensor_working = tk("Say what it measures.");
      if (!/^\d+(\.\d{1,2})?$/.test(f.device_price.trim())) e.device_price = tk("Enter the price in rupees, like 4500.");
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        await api(editing ? `admin/devices/${editing.id}/` : "admin/devices/", { method: editing ? "PATCH" : "POST", body: { sensor_type: f.sensor_type.trim(), sensor_working: f.sensor_working.trim(), device_price: f.device_price.trim() } });
        toast.success(editing ? tr("Device saved") : tr("Device added"), { description: tr("Recorded in the audit log.") });
        onSaved();
      } catch (x) {
        const a = x as AdminError;
        setErrs(a.fields);
        setTop(Object.keys(a.fields).length ? "" : a.message);
      }
    });
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={editing ? tr("Edit {name}", { name: editing.name }) : tr("Add IoT device")}
      desc={editing ? undefined : tr("A collar or sensor that plans can include.")}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={submit}>
            {editing ? tr("Save device") : tr("Add device")}
          </Btn>
        </>
      }
    >
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{tr(top)}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        <Field label={tr("Device name")} required error={errs.sensor_type}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.sensor_type} maxLength={200} value={f.sensor_type} onChange={set("sensor_type")} placeholder={tr("e.g. Collar G2")} />}
        </Field>
        <Field label={tr("Price (Rs)")} required error={errs.device_price}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.device_price} inputMode="decimal" maxLength={12} value={f.device_price} onChange={set("device_price")} placeholder={tr("e.g. 4500")} dir="ltr" />}
        </Field>
        <Field label={tr("What it measures")} required full error={errs.sensor_working}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.sensor_working} maxLength={500} value={f.sensor_working} onChange={set("sensor_working")} placeholder={tr("e.g. Temperature, heart rate and location")} />}
        </Field>
      </div>
    </Modal>
  );
}

export default function Plans() {
  const url = useUrlState();
  const tr = useT();
  const fm = useFmt();
  const fmtNum = fm.num;
  const fmtRs = fm.rs;
  // const tab = url.get("tab") === "devices" ? "devices" : "plans";
  const want = url.get("tab");
  const tab = want === "devices" || want === "collars" ? want : "plans";
  // Search, filter and the open record belong to the Collars tab only, so changing tab clears them.
  const go = (t: string | null) => url.set({ tab: t, q: null, use: null, open: null });
  const plans = useApi<Page<Plan>>("admin/plans/?page_size=100");
  const devices = useApi<Page<Device>>("admin/devices/?page_size=100");
  const collars = useApi<Page<CollarUnit>>("admin/collars/?page_size=1"); // only its count, for the tab
  const [collarForm, setCollarForm] = useState(false);
  const [planForm, setPlanForm] = useState<{ open: boolean; editing: Plan | null }>({ open: false, editing: null });
  const [devForm, setDevForm] = useState<{ open: boolean; editing: Device | null }>({ open: false, editing: null });
  const [del, setDel] = useState<{ kind: "plan" | "device"; id: number; name: string } | null>(null);
  const [delErr, setDelErr] = useState("");
  const { busy, run } = useAction();
  const devList = devices.data?.results || [];

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Plans & devices")}</h1>
          <p>{tr("Subscription plans, the collars they include and who uses them")}</p>
        </div>
        <div className="actions">
          {tab === "plans" ? (
            <button type="button" className="btn btn-primary" onClick={() => setPlanForm({ open: true, editing: null })}>
              <Icon name="plus" size={16} />
              {tr("New plan")}
            </button>
          ) : tab === "collars" ? (
            <button type="button" className="btn btn-primary" onClick={() => setCollarForm(true)}>
              <Icon name="plus" size={16} />
              {tr("Add collar")}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setDevForm({ open: true, editing: null })}>
              <Icon name="plus" size={16} />
              {tr("Add device")}
            </button>
          )}
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="tabs" role="tablist" aria-label={tr("Plans, devices or collars")}>
          <button type="button" role="tab" aria-selected={tab === "plans"} className={`tab${tab === "plans" ? " is-active" : ""}`} onClick={() => go(null)}>
            {tr("Subscription plans")} {plans.data && <span className="n">{fmtNum(plans.data.count)}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === "devices"} className={`tab${tab === "devices" ? " is-active" : ""}`} onClick={() => go("devices")}>
            {tr("IoT devices")} {devices.data && <span className="n">{fmtNum(devices.data.count)}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === "collars"} className={`tab${tab === "collars" ? " is-active" : ""}`} onClick={() => go("collars")}>
            {tr("Collars")} {collars.data && <span className="n">{fmtNum(collars.data.count)}</span>}
          </button>
        </div>
        {tab === "collars" ? (
          <CollarsTab adding={collarForm} onAdded={() => setCollarForm(false)} onChanged={collars.reload} />
        ) : tab === "plans" ? (
          plans.error && !plans.data ? (
            <ErrorState error={plans.error} onRetry={plans.reload} />
          ) : !plans.data ? (
            <SkeletonRows rows={4} />
          ) : plans.data.results.length === 0 ? (
            <EmptyState art="plans" title={tr("No plans yet")} text={devList.length ? tr("Create the plans farmers can subscribe to.") : tr("First add a collar on the IoT devices tab, then create plans that include it.")} />
          ) : (
            /* Old: <div className="grid g4 adm-card-pad"> left the third plan alone on a row on tablets and phones. */
            <div className="grid g4 adm-card-pad adm-plan-grid">
              {plans.data.results.map((p) => (
                <div key={p.id} className="card adm-plan">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <h3>{tr(p.plan_name)}</h3>
                    {statusChip(p.status, tr(p.status_name))}
                  </div>
                  <span className="price num">
                    {fmtRs(p.price)} <small>/ {p.duration === "M" ? tr("month") : tr("year")}</small>
                  </span>
                  <dl>
                    <dt>{tr("Collar")}</dt>
                    <dd>{p.device.name}</dd>
                    <dt>{tr("Subscribers")}</dt>
                    <dd className="num">{fmtNum(p.subscribers)}</dd>
                    <dt>{tr("Collars sold")}</dt>
                    <dd className="num">{fmtNum(p.devices_sold)}</dd>
                  </dl>
                  <div className="actions">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPlanForm({ open: true, editing: p })} aria-label={tr("Edit {name}, {billing}", { name: tr(p.plan_name), billing: tr(p.duration_name) })}>
                      <Icon name="pen" size={15} />
                      {tr("Edit")}
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} aria-label={tr("Remove {name}, {billing}", { name: tr(p.plan_name), billing: tr(p.duration_name) })} onClick={() => (setDelErr(""), setDel({ kind: "plan", id: p.id, name: `${tr(p.plan_name)} (${tr(p.duration_name)})` }))}>
                      <Icon name="trash" size={15} />
                      {tr("Remove")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : devices.error && !devices.data ? (
          <ErrorState error={devices.error} onRetry={devices.reload} />
        ) : !devices.data ? (
          <SkeletonRows rows={4} />
        ) : devList.length === 0 ? (
          <EmptyState art="devices" title={tr("No IoT devices yet")} text={tr("Add the collars and sensors CowSync sells. Plans are built on them.")} />
        ) : (
          <DataTable
            label={tr("IoT devices")}
            rows={devList}
            title={(d) => d.name}
            sub={(d) => `${fmtRs(d.price)} · ${tr("in {plans}", { plans: fm.plural(d.plans, "plan") })}`}
            lead={() => (
              <span className="thumb tone-ins">
                <Icon name="radio" size={18} />
              </span>
            )}
            trail={(d) => (
              <button type="button" className="iconbtn" aria-label={tr("Edit {name}", { name: d.name })} onClick={() => setDevForm({ open: true, editing: d })}>
                <Icon name="pen" size={16} />
              </button>
            )}
            cols={[
              { key: "name", head: tr("Device"), cell: (d) => (<span className="cellflex"><span className="thumb tone-ins" style={{ width: 32, height: 32 }}><Icon name="radio" size={16} /></span><b>{d.name}</b></span>) },
              { key: "m", head: tr("What it measures"), cell: (d) => <span className="clip">{d.measures || "–"}</span> },
              { key: "price", head: tr("Price"), className: "r nowrap num", cell: (d) => fmtRs(d.price) },
              { key: "plans", head: tr("Used in plans"), className: "r num", cell: (d) => fmtNum(d.plans) },
              {
                key: "act",
                head: "",
                className: "r",
                cell: (d) => (
                  <div className="adm-row-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDevForm({ open: true, editing: d })} aria-label={tr("Edit {name}", { name: d.name })}>
                      <Icon name="pen" size={15} />
                      {tr("Edit")}
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} onClick={() => (setDelErr(""), setDel({ kind: "device", id: d.id, name: d.name }))} aria-label={tr("Remove {name}", { name: d.name })}>
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        )}
      </div>

      <PlanDialog open={planForm.open} editing={planForm.editing} devices={devList} onClose={() => setPlanForm({ open: false, editing: null })} onSaved={() => (setPlanForm({ open: false, editing: null }), plans.reload())} />
      <DeviceDialog open={devForm.open} editing={devForm.editing} onClose={() => setDevForm({ open: false, editing: null })} onSaved={() => (setDevForm({ open: false, editing: null }), devices.reload(), plans.reload())} />
      <Modal
        open={!!del}
        alert
        size="sm"
        busy={busy}
        onClose={() => setDel(null)}
        title={del ? tr("Remove {name}?", { name: del.name }) : tr("Remove")}
        desc={del?.kind === "plan" ? tr("Farmers can no longer choose it. If anyone is subscribed, it can't be removed: set it to Inactive instead.") : tr("If a plan includes this device, it can't be removed.")}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDel(null)} disabled={busy}>
              {tr("Cancel")}
            </button>
            <Btn
              className="btn-danger"
              busy={busy}
              onClick={() =>
                run(async () => {
                  if (!del) return;
                  try {
                    await api(`admin/${del.kind === "plan" ? "plans" : "devices"}/${del.id}/`, { method: "DELETE" });
                    toast.success(tr("{name} was removed", { name: del.name }), { description: tr("Recorded in the audit log.") });
                    setDel(null);
                    (del.kind === "plan" ? plans : devices).reload();
                  } catch (e) {
                    setDelErr((e as AdminError).message);
                  }
                })
              }
            >
              {tr("Remove")}
            </Btn>
          </>
        }
      >
        {delErr ? (
          <div className="alert alert-bad" role="alert">
            <Icon name="alert" size={18} />
            <div>
              <p>{tr(delErr)}</p>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
