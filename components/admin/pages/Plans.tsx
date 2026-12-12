"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type Device, type Page, type Plan } from "@/lib/admin/api";
import { fmtNum, fmtRs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { Btn, DataTable, EmptyState, ErrorState, Field, Input, Modal, SkeletonRows } from "../ui";

const PLAN_NAMES = [
  { value: "BP", label: "Basic" },
  { value: "SP", label: "Standard" },
  { value: "GP", label: "Gold" },
  { value: "PP", label: "Platinum" },
];
const STATUS = [
  { value: "A", label: "Active" },
  { value: "I", label: "Inactive" },
  { value: "R", label: "Expired" },
];
const statusChip = (s: string, name: string) => <span className={`chip ${s === "A" ? "chip-ok" : s === "R" ? "chip-bad" : ""}`}>{name}</span>;

type PlanForm = { plan: string; price: string; duration: string; status: string; device: string };

function PlanDialog({ open, editing, devices, onClose, onSaved }: { open: boolean; editing: Plan | null; devices: Device[]; onClose: () => void; onSaved: () => void }) {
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
      if (!f.plan) e.plan = "Choose a plan name.";
      if (!/^\d{1,9}$/.test(f.price.trim())) e.price = "Enter the price in rupees, like 20000.";
      if (!f.device) e.device = "Choose the collar this plan includes.";
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        await api(editing ? `admin/plans/${editing.id}/` : "admin/plans/", { method: editing ? "PATCH" : "POST", body: { ...f, price: f.price.trim() } });
        toast.success(editing ? "Plan saved" : "Plan added", { description: "Recorded in the audit log." });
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
      title={editing ? `Edit ${editing.plan_name}` : "New plan"}
      desc={editing ? (editing.subscribers ? `${fmtNum(editing.subscribers)} ${editing.subscribers === 1 ? "farmer is" : "farmers are"} on this plan.` : "Nobody is on this plan yet.") : "Plans show on the pricing page and in the app."}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <Btn busy={busy} onClick={submit}>
            {editing ? "Save plan" : "Add plan"}
          </Btn>
        </>
      }
    >
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{top}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        <Field label="Plan" required error={errs.plan}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.plan} onChange={set("plan")}>
              <option value="">Select…</option>
              {PLAN_NAMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Price (Rs)" required error={errs.price}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.price} inputMode="numeric" maxLength={9} value={f.price} onChange={set("price")} placeholder="e.g. 20000" />}
        </Field>
        <Field label="Billing" error={errs.duration}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.duration} onChange={set("duration")}>
              <option value="M">Monthly</option>
              <option value="Y">Yearly</option>
            </select>
          )}
        </Field>
        <Field label="Status" error={errs.status}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.status} onChange={set("status")}>
              {STATUS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Collar" required full error={errs.device} hint={devices.length ? undefined : "Add an IoT device first, on the IoT devices tab."}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.device} onChange={set("device")} disabled={!devices.length}>
              <option value="">Select…</option>
              {devices.map((dv) => (
                <option key={dv.id} value={dv.id}>
                  {dv.name} · {fmtRs(dv.price)}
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
      if (!f.sensor_type.trim()) e.sensor_type = "Enter the device name.";
      if (!f.sensor_working.trim()) e.sensor_working = "Say what it measures.";
      if (!/^\d+(\.\d{1,2})?$/.test(f.device_price.trim())) e.device_price = "Enter the price in rupees, like 4500.";
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        await api(editing ? `admin/devices/${editing.id}/` : "admin/devices/", { method: editing ? "PATCH" : "POST", body: { sensor_type: f.sensor_type.trim(), sensor_working: f.sensor_working.trim(), device_price: f.device_price.trim() } });
        toast.success(editing ? "Device saved" : "Device added", { description: "Recorded in the audit log." });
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
      title={editing ? `Edit ${editing.name}` : "Add IoT device"}
      desc={editing ? undefined : "A collar or sensor that plans can include."}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <Btn busy={busy} onClick={submit}>
            {editing ? "Save device" : "Add device"}
          </Btn>
        </>
      }
    >
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{top}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        <Field label="Device name" required error={errs.sensor_type}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.sensor_type} maxLength={200} value={f.sensor_type} onChange={set("sensor_type")} placeholder="e.g. Collar G2" />}
        </Field>
        <Field label="Price (Rs)" required error={errs.device_price}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.device_price} inputMode="decimal" maxLength={12} value={f.device_price} onChange={set("device_price")} placeholder="e.g. 4500" />}
        </Field>
        <Field label="What it measures" required full error={errs.sensor_working}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.sensor_working} maxLength={500} value={f.sensor_working} onChange={set("sensor_working")} placeholder="e.g. Temperature, heart rate and location" />}
        </Field>
      </div>
    </Modal>
  );
}

export default function Plans() {
  const url = useUrlState();
  const tab = url.get("tab") === "devices" ? "devices" : "plans";
  const plans = useApi<Page<Plan>>("admin/plans/?page_size=100");
  const devices = useApi<Page<Device>>("admin/devices/?page_size=100");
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
          <h1>Plans & devices</h1>
          <p>Subscription plans, the collars they include and who uses them</p>
        </div>
        <div className="actions">
          {tab === "plans" ? (
            <button type="button" className="btn btn-primary" onClick={() => setPlanForm({ open: true, editing: null })}>
              <Icon name="plus" size={16} />
              New plan
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setDevForm({ open: true, editing: null })}>
              <Icon name="plus" size={16} />
              Add device
            </button>
          )}
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="tabs" role="tablist" aria-label="Plans or devices">
          <button type="button" role="tab" aria-selected={tab === "plans"} className={`tab${tab === "plans" ? " is-active" : ""}`} onClick={() => url.set({ tab: null })}>
            Subscription plans {plans.data && <span className="n">{plans.data.count}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === "devices"} className={`tab${tab === "devices" ? " is-active" : ""}`} onClick={() => url.set({ tab: "devices" })}>
            IoT devices {devices.data && <span className="n">{devices.data.count}</span>}
          </button>
        </div>
        {tab === "plans" ? (
          plans.error && !plans.data ? (
            <ErrorState error={plans.error} onRetry={plans.reload} />
          ) : !plans.data ? (
            <SkeletonRows rows={4} />
          ) : plans.data.results.length === 0 ? (
            <EmptyState art="plans" title="No plans yet" text={devList.length ? "Create the plans farmers can subscribe to." : "First add a collar on the IoT devices tab, then create plans that include it."} />
          ) : (
            /* Old: <div className="grid g4 adm-card-pad"> left the third plan alone on a row on tablets and phones. */
            <div className="grid g4 adm-card-pad adm-plan-grid">
              {plans.data.results.map((p) => (
                <div key={p.id} className="card adm-plan">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <h3>{p.plan_name}</h3>
                    {statusChip(p.status, p.status_name)}
                  </div>
                  <span className="price num">
                    {fmtRs(p.price)} <small>/ {p.duration === "M" ? "month" : "year"}</small>
                  </span>
                  <dl>
                    <dt>Collar</dt>
                    <dd>{p.device.name}</dd>
                    <dt>Subscribers</dt>
                    <dd className="num">{fmtNum(p.subscribers)}</dd>
                    <dt>Collars sold</dt>
                    <dd className="num">{fmtNum(p.devices_sold)}</dd>
                  </dl>
                  <div className="actions">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPlanForm({ open: true, editing: p })} aria-label={`Edit ${p.plan_name}, ${p.duration_name}`}>
                      <Icon name="pen" size={15} />
                      Edit
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} aria-label={`Remove ${p.plan_name}, ${p.duration_name}`} onClick={() => (setDelErr(""), setDel({ kind: "plan", id: p.id, name: `${p.plan_name} (${p.duration_name})` }))}>
                      <Icon name="trash" size={15} />
                      Remove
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
          <EmptyState art="devices" title="No IoT devices yet" text="Add the collars and sensors CowSync sells. Plans are built on them." />
        ) : (
          <DataTable
            label="IoT devices"
            rows={devList}
            title={(d) => d.name}
            sub={(d) => `${fmtRs(d.price)} · in ${d.plans} ${d.plans === 1 ? "plan" : "plans"}`}
            lead={() => (
              <span className="thumb tone-ins">
                <Icon name="radio" size={18} />
              </span>
            )}
            trail={(d) => (
              <button type="button" className="iconbtn" aria-label={`Edit ${d.name}`} onClick={() => setDevForm({ open: true, editing: d })}>
                <Icon name="pen" size={16} />
              </button>
            )}
            cols={[
              { key: "name", head: "Device", cell: (d) => (<span className="cellflex"><span className="thumb tone-ins" style={{ width: 32, height: 32 }}><Icon name="radio" size={16} /></span><b>{d.name}</b></span>) },
              { key: "m", head: "What it measures", cell: (d) => <span className="clip">{d.measures || "–"}</span> },
              { key: "price", head: "Price", className: "r nowrap num", cell: (d) => fmtRs(d.price) },
              { key: "plans", head: "Used in plans", className: "r num", cell: (d) => fmtNum(d.plans) },
              {
                key: "act",
                head: "",
                className: "r",
                cell: (d) => (
                  <div className="adm-row-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDevForm({ open: true, editing: d })} aria-label={`Edit ${d.name}`}>
                      <Icon name="pen" size={15} />
                      Edit
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} onClick={() => (setDelErr(""), setDel({ kind: "device", id: d.id, name: d.name }))} aria-label={`Remove ${d.name}`}>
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
        title={del ? `Remove ${del.name}?` : "Remove"}
        desc={del?.kind === "plan" ? "Farmers can no longer choose it. If anyone is subscribed, it can't be removed: set it to Inactive instead." : "If a plan includes this device, it can't be removed."}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDel(null)} disabled={busy}>
              Cancel
            </button>
            <Btn
              className="btn-danger"
              busy={busy}
              onClick={() =>
                run(async () => {
                  if (!del) return;
                  try {
                    await api(`admin/${del.kind === "plan" ? "plans" : "devices"}/${del.id}/`, { method: "DELETE" });
                    toast.success(`${del.name} was removed`, { description: "Recorded in the audit log." });
                    setDel(null);
                    (del.kind === "plan" ? plans : devices).reload();
                  } catch (e) {
                    setDelErr((e as AdminError).message);
                  }
                })
              }
            >
              Remove
            </Btn>
          </>
        }
      >
        {delErr ? (
          <div className="alert alert-bad" role="alert">
            <Icon name="alert" size={18} />
            <div>
              <p>{delErr}</p>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
