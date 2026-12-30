"use client";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PickList } from "@/components/console/PickList";
import { Btn, EmptyState, Modal, SkeletonRows } from "@/components/console/ui";
import { useAction, useApi } from "@/lib/console/hooks";
import { Icon } from "@/components/public/Icon";
import { useFmt, useT } from "@/lib/i18n/client";
import { api, ConsoleError, type Cow, type MyCollar, type MyCollars } from "@/lib/farm/api";
import { FarmErrorState } from "./bits";

function Notice({ text, warn }: { text: string; warn?: boolean }) {
  const tr = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.scrollIntoView({ block: "nearest" }), [text]); // below a long list on a phone, it would be missed
  return (
    <div ref={ref} className={`alert ${warn ? "alert-warn" : "alert-bad"}`} role="alert" style={{ marginTop: 12 }}>
      <Icon name="alert" size={18} />
      <div>
        <p>{tr(text)}</p>
      </div>
    </div>
  );
}

/** Lists the farmer's own collars, free ones first. Taking one from another cow is confirmed before it happens. */
function FitDialog({ open, cow, onClose, onSaved }: { open: boolean; cow: Cow; onClose: () => void; onSaved: () => void }) {
  const tr = useT();
  const { data, error, loading, reload } = useApi<MyCollars>(open ? "farm/collars/mine/" : null);
  const [pick, setPick] = useState<number | null>(null);
  const [ask, setAsk] = useState("");
  const [err, setErr] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (!open) return;
    setPick(null);
    setAsk("");
    setErr("");
  }, [open, cow.id]);
  const wearing = cow.collar.state !== "none";
  const list = (data?.results || []).filter((c) => c.cow?.id !== cow.id);
  const ready = !!data && !loading;
  const submit = () =>
    run(async () => {
      if (!pick) return;
      setErr("");
      try {
        const c = await api<MyCollar>(`farm/cows/${cow.id}/collar/`, { method: "PUT", body: { collar: pick, move: !!ask } });
        toast.success(tr("{name} is fitted", { name: c.serial }), { description: cow.label });
        onSaved();
      } catch (x) {
        const e = x as ConsoleError;
        if (e.code === "collar_in_use") return setAsk(e.message);
        setAsk("");
        setErr(e.message);
        if (e.status === 409 || e.status === 404) reload();
      }
    });
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={wearing ? tr("Change {name}'s collar", { name: cow.name || cow.tag }) : tr("Fit a collar to {name}", { name: cow.name || cow.tag })}
      desc={list.length ? tr("Match the ID printed on the collar.") : undefined}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          {list.length > 0 && (
            <Btn busy={busy} disabled={!pick || !ready || busy} onClick={submit}>
              {ask ? tr("Confirm change") : tr("Put it on her")}
            </Btn>
          )}
        </>
      }
    >
      {error && !loading ? (
        <FarmErrorState error={error} onRetry={reload} />
      ) : !ready ? (
        <SkeletonRows rows={3} cols={2} />
      ) : list.length === 0 ? (
        <EmptyState art="neckband" title={wearing ? tr("No other collar") : tr("No collars yet")} text={tr("Collars CowSync gives you show here, ready to fit.")} />
      ) : (
        <>
          <PickList
            items={list.map((c) => ({ id: c.id, title: c.serial, sub: c.cow ? tr("On {cow}", { cow: c.cow.label }) : tr("Free") }))}
            value={pick}
            disabled={busy}
            onChange={(id) => (setPick(id), setAsk(""), setErr(""))}
            label={tr("Your collars")}
            filterLabel={tr("Find a collar or cow")}
          />
          {(ask || err) && <Notice text={ask || err} warn={!!ask} />}
        </>
      )}
    </Modal>
  );
}

/** The collar a cow wears, in her panel: its ID, and fit, change or take off. */
export default function CowCollar({ cow, onChanged }: { cow: Cow; onChanged: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const [dialog, setDialog] = useState<"fit" | "off" | null>(null);
  const [err, setErr] = useState("");
  const { busy, run } = useAction();
  const wearing = cow.collar.state !== "none";
  const name = cow.collar.serial || cow.collar.name || "";
  const saved = () => {
    setDialog(null);
    onChanged();
  };
  const takeOff = () =>
    run(async () => {
      setErr("");
      try {
        await api(`farm/cows/${cow.id}/collar/`, { method: "DELETE" });
        toast.success(tr("Collar taken off"), { description: cow.label });
        saved();
      } catch (x) {
        setErr((x as ConsoleError).message);
      }
    });
  return (
    <section className="adm-sec" aria-labelledby="frm-cow-collar">
      <h4 id="frm-cow-collar">{tr("Collar")}</h4>
      <div className="adm-link">
        <div>
          {wearing ? (
            <>
              <b>
                <bdi>{name}</bdi>
              </b>
              {cow.collar.last_seen && <span className="small muted">{tr("Last reading {when}", { when: fm.when(cow.collar.last_seen) })}</span>}
            </>
          ) : (
            <span className="muted">{tr("Fit one to follow her vitals and where she is.")}</span>
          )}
        </div>
        <div className="actions">
          <button type="button" className={`btn btn-sm ${wearing ? "btn-secondary" : "btn-primary"}`} onClick={() => setDialog("fit")}>
            {wearing ? tr("Change") : tr("Fit collar")}
          </button>
          {wearing && (
            <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} onClick={() => (setErr(""), setDialog("off"))}>
              {tr("Take off")}
            </button>
          )}
        </div>
      </div>
      <FitDialog open={dialog === "fit"} cow={cow} onClose={() => setDialog(null)} onSaved={saved} />
      <Modal
        open={dialog === "off"}
        alert
        size="sm"
        busy={busy}
        onClose={() => setDialog(null)}
        title={tr("Take {name} off {cow}?", { name, cow: cow.name || cow.tag })}
        desc={tr("Her saved readings stay. New readings stop until a collar is on her again.")}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDialog(null)} disabled={busy}>
              {tr("Keep it on")}
            </button>
            <Btn busy={busy} className="btn-danger" onClick={takeOff}>
              {tr("Take off")}
            </Btn>
          </>
        }
      >
        {err ? <Notice text={err} /> : null}
      </Modal>
    </section>
  );
}
