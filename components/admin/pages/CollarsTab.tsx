"use client";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PickList } from "@/components/console/PickList";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type CollarCow, type CollarUnit, type Page } from "@/lib/admin/api";
import { qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { Btn, CellButton, DataTable, Drawer, EmptyState, ErrorState, Field, Input, Modal, Pager, SearchBox, SkeletonRows } from "../ui";

const STATE: Record<CollarUnit["state"], { label: string; chip: string }> = {
  online: { label: tk("Online"), chip: "chip-ok" },
  offline: { label: tk("Offline"), chip: "chip-bad" },
  never: { label: tk("Not reporting yet"), chip: "chip-warn" },
  none: { label: tk("Not on a cow"), chip: "" },
};
const LOG = tk("Recorded in the audit log.");

function StateChip({ c }: { c: CollarUnit }) {
  const tr = useT();
  return <span className={`chip ${STATE[c.state].chip}`}>{tr(STATE[c.state].label)}</span>;
}

function Problem({ text, warn }: { text: string; warn?: boolean }) {
  const tr = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.scrollIntoView({ block: "nearest" }), [text]); // below a long list on a phone, it would be missed
  if (!text) return null;
  return (
    <div ref={ref} className={`alert ${warn ? "alert-warn" : "alert-bad"}`} role="alert">
      <Icon name="alert" size={18} />
      <div>
        <p>{tr(text)}</p>
      </div>
    </div>
  );
}

/** Adds a collar (no `collar`), or changes which farmer has one. The ID is fixed once saved. */
function CollarForm({ open, collar, onClose, onSaved }: { open: boolean; collar: CollarUnit | null; onClose: () => void; onSaved: () => void }) {
  const tr = useT();
  const [serial, setSerial] = useState("");
  const [owner, setOwner] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (!open) return;
    setSerial("");
    setOwner(collar?.owner?.username || "");
    setErrs({});
    setTop("");
    if (collar) return;
    const ctrl = new AbortController();
    // The next free ID is only a suggestion: if it doesn't load, the admin types the one printed on the collar.
    api<{ serial: string }>("admin/collars/next/", { signal: ctrl.signal })
      .then((d) => setSerial((s) => s || d.serial))
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [open, collar]);
  const submit = () =>
    run(async () => {
      const id = serial.trim().toUpperCase();
      if (!collar && !/^CS-COLLAR-\d{3,6}$/.test(id)) return setErrs({ serial: tk("Use an ID like CS-COLLAR-001.") });
      setErrs({});
      setTop("");
      try {
        if (collar) await api(`admin/collars/${collar.id}/`, { method: "PATCH", body: { owner: owner.trim() } });
        else await api("admin/collars/", { method: "POST", body: { serial: id, owner: owner.trim() } });
        toast.success(collar ? tr("Collar saved") : tr("Collar added"), { description: tr(LOG) });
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
      title={collar ? tr("Who has {name}?", { name: collar.serial }) : tr("Add a collar")}
      desc={collar ? tr("Only this farmer can see the collar and put it on a cow.") : tr("One entry for each real collar, with the ID printed on it.")}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={submit}>
            {collar ? tr("Save farmer") : tr("Save collar")}
          </Btn>
        </>
      }
    >
      <Problem text={top} />
      <form
        className="form-grid"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void submit();
        }}
      >
        {!collar && (
          <Field label={tr("Collar ID")} required full error={errs.serial} hint={tk("It can't be changed later. It must match the printed label.")}>
            {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.serial} maxLength={16} value={serial} onChange={(e) => (setSerial(e.target.value), setErrs({ ...errs, serial: "" }))} placeholder="CS-COLLAR-001" /* i18n-ignore: an ID, the same in both languages */ dir="ltr" autoComplete="off" autoCapitalize="characters" />}
          </Field>
        )}
        <Field label={tr("Farmer's username")} full error={errs.owner} hint={collar ? tk("Leave empty to take the collar back.") : tk("Leave empty if it has no farmer yet.")}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.owner} maxLength={150} value={owner} onChange={(e) => (setOwner(e.target.value), setErrs({ ...errs, owner: "" }))} placeholder={tr("e.g. ali_raza")} dir="ltr" autoComplete="off" autoCapitalize="none" spellCheck={false} />}
        </Field>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

/** Puts the collar on one of its farmer's cows. If that takes a collar off a cow, the server asks first. */
function FitDialog({ open, collar, onClose, onSaved }: { open: boolean; collar: CollarUnit | null; onClose: () => void; onSaved: () => void }) {
  const tr = useT();
  const { data, error, loading, reload } = useApi<{ results: CollarCow[] }>(open && collar ? `admin/collars/${collar.id}/cow/` : null);
  const [cow, setCow] = useState<number | null>(null);
  const [ask, setAsk] = useState("");
  const [top, setTop] = useState("");
  const { busy, run } = useAction();
  const cid = collar?.id;
  useEffect(() => {
    if (!open) return;
    setCow(null);
    setAsk("");
    setTop("");
  }, [open, cid]);
  const cows = (data?.results || []).filter((c) => c.id !== collar?.cow?.id);
  const submit = () =>
    run(async () => {
      if (!collar || !cow) return;
      setTop("");
      try {
        await api(`admin/collars/${collar.id}/cow/`, { method: "PUT", body: { cow, move: !!ask } });
        toast.success(tr("{name} is fitted", { name: collar.serial }), { description: tr(LOG) });
        onSaved();
      } catch (x) {
        const a = x as AdminError;
        if (a.code === "collar_in_use") return setAsk(a.message);
        setAsk("");
        setTop(a.message);
        if (a.status === 409) reload();
      }
    });
  const ready = !!data && !loading;
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={collar?.cow ? tr("Move {name}", { name: collar.serial }) : tr("Fit {name}", { name: collar?.serial || "" })}
      desc={collar?.cow ? tr("It is on {cow} now. Readings already saved stay with her.", { cow: collar.cow.label }) : collar?.owner ? tr("Choose one of {name}'s cows.", { name: collar.owner.name }) : undefined}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          {cows.length > 0 && (
            <Btn busy={busy} disabled={!cow || !ready || busy} onClick={submit}>
              {ask ? tr("Confirm change") : tr("Put it on her")}
            </Btn>
          )}
        </>
      }
    >
      {error && !loading ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !ready ? (
        <SkeletonRows rows={3} cols={2} />
      ) : cows.length === 0 ? (
        <p className="muted">{collar?.cow ? tr("The farmer has no other cow. Cows show here once they are added to a farm.") : tr("The farmer has no cows yet. Cows show here once they are added to a farm.")}</p>
      ) : (
        <>
          <PickList
            items={cows.map((c) => ({ id: c.id, title: c.label, sub: c.farm, note: c.collar || undefined }))}
            value={cow}
            disabled={busy}
            onChange={(id) => (setCow(id), setAsk(""), setTop(""))}
            label={tr("Cows")}
            filterLabel={tr("Find a cow or farm")}
          />
          <div style={{ marginTop: ask || top ? 12 : 0 }}>
            <Problem text={ask || top} warn={!!ask} />
          </div>
        </>
      )}
    </Modal>
  );
}

export default function CollarsTab({ adding, onAdded, onChanged }: { adding: boolean; onAdded: () => void; onChanged: () => void }) {
  const url = useUrlState();
  const tr = useT();
  const fm = useFmt();
  const q = url.get("q");
  const use = url.get("use");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const { data, error, loading, reload } = useApi<Page<CollarUnit>>(qs("admin/collars/", { q, use, page }));
  const openId = parseInt(url.get("open"), 10) || null;
  const detail = useApi<CollarUnit>(openId ? `admin/collars/${openId}/` : null);
  const cur = detail.data && detail.data.id === openId ? detail.data : null;
  const [dialog, setDialog] = useState<"owner" | "fit" | "off" | "delete" | null>(null);
  const [err, setErr] = useState("");
  const { busy, run } = useAction();

  useEffect(() => {
    if (error?.status === 404 && page > 1) url.set({ page: null });
  }, [error, page, url]);

  const open = (c: CollarUnit) => url.set({ open: c.id }, { resetPage: false });
  const close = () => url.set({ open: null }, { resetPage: false });
  const ask = (d: typeof dialog) => (setErr(""), setDialog(d));
  const changed = () => {
    setDialog(null);
    reload();
    detail.reload();
    onChanged();
  };
  const act = () =>
    run(async () => {
      if (!cur) return;
      try {
        await api(dialog === "off" ? `admin/collars/${cur.id}/cow/` : `admin/collars/${cur.id}/`, { method: "DELETE" });
        toast.success(dialog === "off" ? tr("{name} is off the cow", { name: cur.serial }) : tr("{name} was removed", { name: cur.serial }), { description: tr(LOG) });
        if (dialog === "delete") {
          setDialog(null);
          close();
          reload();
          onChanged();
        } else changed();
      } catch (x) {
        setErr((x as AdminError).message);
      }
    });

  return (
    <>
      <div className="toolbar">
        <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder={tr("Collar ID, farmer or cow")} label={tr("Search {what}", { what: tr("collars") })} />
        <select className="select" aria-label={tr("Show")} value={use} onChange={(e) => url.set({ use: e.target.value })}>
          <option value="">{tr("All collars")}</option>
          <option value="fitted">{tr("On a cow")}</option>
          <option value="free">{tr("Not on a cow")}</option>
        </select>
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <SkeletonRows rows={4} />
      ) : data.results.length === 0 ? (
        q || use ? (
          <EmptyState
            art="search"
            title={tr("No matching {what}", { what: tr("collars") })}
            text={tr("Try other words, or clear the filters.")}
            action={
              <button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, use: null })}>
                {tr("Clear filters")}
              </button>
            }
          />
        ) : (
          <EmptyState art="pegs" title={tr("No collars yet")} text={tr("Add each collar with the ID printed on it, then give it to a farmer and fit it to a cow.")} />
        )
      ) : (
        <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
          <DataTable
            label={tr("Collars")}
            rows={data.results}
            onOpen={open}
            title={(c) => <bdi>{c.serial}</bdi>}
            sub={(c) => [c.cow?.label, c.owner?.name || tr("No farmer")].filter(Boolean).join(" · ")}
            trail={(c) => <StateChip c={c} />}
            cols={[
              { key: "id", head: tr("Collar ID"), className: "nowrap", cell: (c) => (<CellButton onClick={() => open(c)} label={tr("Open {name}", { name: c.serial })}><b><bdi>{c.serial}</bdi></b></CellButton>) },
              { key: "owner", head: tr("Farmer"), cell: (c) => (c.owner ? <span><span style={{ color: "var(--ink)" }}>{c.owner.name}</span><span className="cellsub" style={{ display: "block" }}><bdi>@{c.owner.username}</bdi></span></span> : "–") },
              { key: "cow", head: tr("Cow"), cell: (c) => (c.cow ? <span><span style={{ color: "var(--ink)" }}><bdi>{c.cow.label}</bdi></span><span className="cellsub" style={{ display: "block" }}>{c.cow.farm}</span></span> : "–") },
              { key: "seen", head: tr("Last reading"), className: "nowrap adm-hide-md", cell: (c) => fm.when(c.last_seen) || "–" },
              { key: "state", head: tr("Status"), cell: (c) => <StateChip c={c} /> },
            ]}
          />
          <Pager page={data.page} pages={data.pages} count={data.count} noun="collars" onPage={(p) => url.set({ page: p })} />
        </div>
      )}

      <Drawer
        open={openId !== null}
        onClose={close}
        label={cur ? cur.serial : tr("Collar")}
        footer={
          cur ? (
            <button type="button" className="btn btn-ghost" style={{ color: "var(--bad)", marginInlineEnd: "auto" }} onClick={() => ask("delete")}>
              <Icon name="trash" size={16} />
              {tr("Remove")}
            </button>
          ) : undefined
        }
      >
        {detail.error && !cur ? (
          <ErrorState error={detail.error} onRetry={detail.reload} />
        ) : !cur ? (
          <SkeletonRows rows={4} cols={2} />
        ) : (
          <>
            <div className="adm-dhead">
              <span className="thumb tone-ins" style={{ width: 48, height: 48, flex: "none" }}>
                <Icon name="radio" size={22} />
              </span>
              <div style={{ minWidth: 0 }}>
                <h2>
                  <bdi>{cur.serial}</bdi>
                </h2>
                <div className="chips">
                  <StateChip c={cur} />
                  {cur.last_seen && <span className="small muted">{tr("Last reading {when}", { when: fm.when(cur.last_seen) })}</span>}
                </div>
              </div>
            </div>
            <section className="adm-sec">
              <h4>{tr("Farmer")}</h4>
              <div className="adm-link">
                <div>
                  {cur.owner ? (
                    <>
                      <b>{cur.owner.name}</b>
                      <span className="small muted">
                        <bdi>@{cur.owner.username}</bdi>
                      </span>
                    </>
                  ) : (
                    <span className="muted">{tr("Nobody has this collar yet.")}</span>
                  )}
                </div>
                <div className="actions">
                  {/* A collar on a cow stays with its farmer, so this waits until it is taken off. */}
                  <button type="button" className={`btn btn-sm ${cur.owner ? "btn-secondary" : "btn-primary"}`} disabled={!!cur.cow} onClick={() => ask("owner")}>
                    {cur.owner ? tr("Change farmer") : tr("Give to a farmer")}
                  </button>
                </div>
              </div>
              {cur.cow && <p className="small muted" style={{ marginTop: 8 }}>{tr("Take the collar off the cow to give it to someone else.")}</p>}
            </section>
            {cur.owner && (
              <section className="adm-sec">
                <h4>{tr("Cow")}</h4>
                <div className="adm-link">
                  <div>
                    {cur.cow ? (
                      <>
                        <b>
                          <bdi>{cur.cow.label}</bdi>
                        </b>
                        <span className="small muted">
                          <bdi>{cur.cow.farm}</bdi> · {tr("since {date}", { date: fm.date(cur.fitted_at) })}
                        </span>
                      </>
                    ) : (
                      <span className="muted">{tr("Ready to fit.")}</span>
                    )}
                  </div>
                  <div className="actions">
                    <button type="button" className={`btn btn-sm ${cur.cow ? "btn-secondary" : "btn-primary"}`} onClick={() => ask("fit")}>
                      {cur.cow ? tr("Move") : tr("Fit to a cow")}
                    </button>
                    {cur.cow && (
                      <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} onClick={() => ask("off")}>
                        {tr("Take off")}
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </Drawer>

      <CollarForm open={adding} collar={null} onClose={onAdded} onSaved={() => (onAdded(), reload(), onChanged())} />
      <CollarForm open={dialog === "owner" && !!cur} collar={cur} onClose={() => setDialog(null)} onSaved={changed} />
      <FitDialog open={dialog === "fit" && !!cur} collar={cur} onClose={() => setDialog(null)} onSaved={changed} />
      <Modal
        open={(dialog === "off" || dialog === "delete") && !!cur}
        alert
        size="sm"
        busy={busy}
        onClose={() => setDialog(null)}
        title={cur ? (dialog === "off" ? tr("Take {name} off {cow}?", { name: cur.serial, cow: cur.cow?.label || "" }) : tr("Remove {name}?", { name: cur.serial })) : ""}
        desc={dialog === "off" ? tr("Her saved readings stay. New readings stop until a collar is on her again.") : tr("Only a collar with no saved readings can be removed.")}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDialog(null)} disabled={busy}>
              {tr("Cancel")}
            </button>
            <Btn className="btn-danger" busy={busy} onClick={act}>
              {dialog === "off" ? tr("Take off") : tr("Remove")}
            </Btn>
          </>
        }
      >
        {err ? <Problem text={err} /> : null}
      </Modal>
    </>
  );
}
