"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToday } from "@/lib/console/hooks";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import EmptyArt from "@/components/console/EmptyArt";
import { Field, Modal } from "@/components/console/ui";
import { useFarm } from "./FarmShell";
import { api, ConsoleError, UNITS, type Collar, type Cow, type Milk, type Session, type Unit } from "@/lib/farm/api";
import { tk } from "@/lib/i18n";
import { useT } from "@/lib/i18n/client";

export function FarmErrorState({ error, onRetry }: { error: ConsoleError; onRetry: () => void }) {
  const tr = useT();
  const offline = error.status === 0;
  return (
    <div className="empty adm-empty" role="alert">
      <EmptyArt kind="gate" />
      <h3>{offline ? tr("Can't reach the server") : tr("This didn't load")}</h3>
      <p>{tr(error.message)}</p>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        <Icon name="refresh" size={16} />
        {tr("Try again")}
      </button>
    </div>
  );
}

const COLLAR_TEXT: Record<Collar["state"], string> = { online: tk("Online"), offline: tk("Offline"), never: tk("Not reporting yet"), none: tk("No collar") };
export function CollarBadge({ collar, pill }: { collar: Collar; pill?: boolean }) {
  const tr = useT();
  return (
    <span className={`frm-collar ${collar.state}${pill ? " frm-collar-pill" : ""}`} title={collar.name || undefined}>
      <i aria-hidden="true" />
      {tr(COLLAR_TEXT[collar.state])}
    </span>
  );
}

export function HealthChip({ health }: { health: "healthy" | "unhealthy" }) {
  const tr = useT();
  return <span className={`chip ${health === "healthy" ? "chip-ok" : "chip-bad"}`}>{health === "healthy" ? tr("Healthy") : tr("Unhealthy")}</span>;
}

export function CowThumb({ cow, size = 36 }: { cow: Pick<Cow, "image_url" | "health">; size?: number }) {
  if (cow.image_url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="adm-thumb" src={cow.image_url} alt="" loading="lazy" style={{ width: size, height: size }} />;
  return (
    <span className={`adm-thumb none ${cow.health === "healthy" ? "tone-herd" : "tone-alert"}`} aria-hidden="true" style={{ width: size, height: size }}>
      <Icon name="cow" size={Math.round(size * 0.5)} />
    </span>
  );
}

/* Screens format days and times with useFmt().day and .clock, which follow the page language. fmtDay and fmtTime stay for old callers. */
/** Today in the farmer's own calendar (the browser's), as YYYY-MM-DD. */
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fmtDay = (iso: string | null | undefined, withYear = false) => {
  if (!iso) return "–";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  if (Number.isNaN(d.getTime())) return "–";
  const today = localDay();
  const day = localDay(d);
  if (day === today) return "Today";
  if (day === localDay(new Date(Date.now() - 864e5))) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
};
export const fmtTime = (hhmm: string | null) => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

/** The farmer's cows for pickers: up to 100 in a list; beyond that the field takes a typed tag. */
export function useCowOptions(farm: number | null) {
  const [cows, setCows] = useState<Cow[] | null>(null);
  const [many, setMany] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    api<{ results: Cow[]; count: number }>(`farm/cows/?page_size=100&sort=tag${farm ? `&farm=${farm}` : ""}`, { signal: ctrl.signal })
      .then((d) => {
        setCows(d.results);
        setMany(d.count > d.results.length);
      })
      .catch(() => setCows([]));
    return () => ctrl.abort();
  }, [farm]);
  return { cows, many };
}

type MilkDraft = { cow: string; session: Session; amount: string; unit: Unit; date: string; time: string };
const defaultSession = (): Session => (new Date().getHours() < 12 ? "morning" : "evening");

/**
 * Milk entry for one cow and one milking. Used inline on the milk page (compact) and in the dashboard dialog.
 * A second record for the same cow, day and session is refused by the server; the farmer can open the first one.
 */
export function MilkForm({
  edit,
  compact,
  onSaved,
  onOpenExisting,
  formId,
  onBusy,
}: {
  edit?: Milk | null;
  compact?: boolean;
  onSaved: (m: Milk) => void;
  onOpenExisting?: (id: number, cow: string, date: string) => void;
  /** Dialog use: the dialog's footer button submits this form. */
  formId?: string;
  onBusy?: (b: boolean) => void;
}) {
  const tr = useT();
  const { scope } = useFarm();
  const { cows, many } = useCowOptions(scope);
  const blank = (): MilkDraft => ({ cow: "", session: defaultSession(), amount: "", unit: "litres", date: localDay(), time: "" });
  // const [d, setD] = useState<MilkDraft>(() =>
  //   edit ? { cow: String(edit.cow.id), session: edit.session || "morning", amount: String(edit.amount), unit: edit.unit, date: edit.date || localDay(), time: edit.time || "" } : blank(),
  // );
  // The day and the morning/evening default come from the farmer's own clock, so they are filled in after the page
  // loads in the browser (the server's UTC clock is up to 5 hours behind Pakistan and gave the wrong day or session).
  const [d, setD] = useState<MilkDraft>(() =>
    edit ? { cow: String(edit.cow.id), session: edit.session || "morning", amount: String(edit.amount), unit: edit.unit, date: edit.date || "", time: edit.time || "" } : { ...blank(), session: "morning", date: "" },
  );
  const today = useToday();
  useEffect(() => {
    if (!today) return;
    setD((p) => (p.date ? p : { ...p, date: today, ...(edit ? {} : { session: defaultSession() }) }));
  }, [today, edit]);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [dup, setDup] = useState<{ id: number; message: string } | null>(null);
  // On a phone the note can land under the sheet's sticky buttons: bring the whole reason into view when it appears.
  const dupRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (dup) dupRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [dup]);
  const [busy, setBusyState] = useState(false);
  const setBusy = (b: boolean) => {
    setBusyState(b);
    onBusy?.(b);
  };
  const set = (k: keyof MilkDraft, v: string) => {
    setD((p) => ({ ...p, [k]: v }));
    setErrs((e) => ({ ...e, [k]: "" }));
    setDup(null);
  };
  // const minDay = useMemo(() => localDay(new Date(Date.now() - 365 * 864e5)), []);
  const minDay = useMemo(() => (today ? localDay(new Date(Date.now() - 365 * 864e5)) : undefined), [today]);

  const save = async () => {
    const e: Record<string, string> = {};
    if (!d.cow.trim()) e.cow = tr("Choose a cow.");
    const amt = Number(d.amount);
    if (!d.amount.trim() || !Number.isFinite(amt) || amt <= 0) e.amount = tr("Enter the amount collected.");
    if (!d.date) e.date = tr("Choose the day.");
    else if (d.date > localDay()) e.date = tr("The date can't be in the future.");
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const body = { cow: d.cow.trim(), session: d.session, amount: amt, unit: d.unit, date: d.date, ...(d.time ? { time: d.time } : {}) };
      const m = await api<Milk>(edit ? `farm/milk/${edit.id}/` : "farm/milk/", { method: edit ? "PATCH" : "POST", body });
      toast.success(edit ? tr("Record updated") : tr("Milk recorded"), { description: `${m.cow.tag} · ${m.session === "evening" ? tr("Evening") : tr("Morning")} · ${m.amount} ${tr(m.unit_text)}` });
      if (!edit) setD((p) => ({ ...blank(), session: p.session, unit: p.unit, date: p.date }));
      onSaved(m);
    } catch (err) {
      const x = err as ConsoleError;
      if (x.status === 409 && x.code === "duplicate") {
        setDup({ id: Number(x.fields.existing_id) || 0, message: tr(x.message) });
      } else if (Object.keys(x.fields || {}).length) {
        setErrs(x.fields);
      } else toast.error(tr(x.message || "The record wasn't saved. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const cowField = (
    <Field label={tr("Cow")} required error={errs.cow} hint={many ? tr("Type the tag, like CS-0042") : undefined}>
      {(id, desc) =>
        many || (cows && cows.length === 0) ? (
          <input id={id} className={`input${errs.cow ? " is-invalid" : ""}`} aria-describedby={desc} value={d.cow} onChange={(e) => set("cow", e.target.value)} placeholder="CS-0042" maxLength={20} list={many ? "frm-cowlist" : undefined} autoComplete="off" />
        ) : (
          <select id={id} className={`select${errs.cow ? " is-invalid" : ""}`} aria-describedby={desc} value={d.cow} onChange={(e) => set("cow", e.target.value)} disabled={!cows}>
            <option value="">{cows ? tr("Choose a cow") : tr("Loading cows…")}</option>
            {cows?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label} · {tr(c.breed)}
              </option>
            ))}
          </select>
        )
      }
    </Field>
  );
  const sessionField = (
    <Field label={tr("Session")} error={errs.session}>
      {(id) => (
        <div className="seg3" role="radiogroup" id={id} aria-label={tr("Session")}>
          {(["morning", "evening"] as Session[]).map((s) => (
            <button key={s} type="button" role="radio" aria-checked={d.session === s} className={d.session === s ? "on" : ""} onClick={() => set("session", s)}>
              {s === "morning" ? tr("Morning") : tr("Evening")}
            </button>
          ))}
        </div>
      )}
    </Field>
  );
  const amountField = (
    <Field label={tr("Amount")} required error={errs.amount || errs.unit}>
      {(id, desc) => (
        <div className="frm-amount">
          <input id={id} className={`input${errs.amount ? " is-invalid" : ""}`} aria-describedby={desc} inputMode="decimal" type="number" min="0.1" step="0.1" value={d.amount} onChange={(e) => set("amount", e.target.value)} placeholder="0.0" />
          <select className="select" aria-label={tr("Unit")} value={d.unit} onChange={(e) => set("unit", e.target.value)}>
            {UNITS.map((u) => (
              <option key={u.value} value={u.value}>
                {tr(u.short)}
              </option>
            ))}
          </select>
        </div>
      )}
    </Field>
  );
  const dateField = (
    <Field label={tr("Date")} error={errs.date}>
      {(id, desc) => <input id={id} type="date" className={`input${errs.date ? " is-invalid" : ""}`} aria-describedby={desc} value={d.date} min={minDay} max={today || undefined} onChange={(e) => set("date", e.target.value)} />}
    </Field>
  );
  const timeField = (
    <Field label={tr("Time")} error={errs.time} hint={compact ? undefined : tr("Optional")}>
      {(id, desc) => <input id={id} type="time" className={`input${errs.time ? " is-invalid" : ""}`} aria-describedby={desc} value={d.time} onChange={(e) => set("time", e.target.value)} />}
    </Field>
  );
  const dupNote = dup && (
    <div className="alert alert-warn" role="alert" ref={dupRef}>
      <Icon name="info" size={18} />
      <div>
        <b>{tr("Already recorded")}</b>
        <p>{dup.message}</p>
      </div>
      {onOpenExisting && dup.id > 0 && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenExisting(dup.id, d.cow.trim(), d.date)}>
          {tr("Open it")}
        </button>
      )}
    </div>
  );
  const datalist = many && cows && (
    <datalist id="frm-cowlist">
      {cows.map((c) => (
        <option key={c.id} value={c.tag}>
          {c.label}
        </option>
      ))}
    </datalist>
  );

  if (compact)
    return (
      <form
        className="frm-entry"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div className="frm-entry-cow">{cowField}</div>
        {sessionField}
        <div className="frm-entry-amount">{amountField}</div>
        {dateField}
        {timeField}
        <button type="submit" className={`btn btn-primary${busy ? " is-loading" : ""}`} disabled={busy}>
          <Icon name="plus" size={16} />
          {tr("Save")}
        </button>
        {dup && <div style={{ gridColumn: "1/-1" }}>{dupNote}</div>}
        {datalist}
      </form>
    );
  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="form-grid">
        <div className="full">{cowField}</div>
        {sessionField}
        {amountField}
        {dateField}
        {timeField}
      </div>
      {dup && <div style={{ marginTop: 12 }}>{dupNote}</div>}
      {datalist}
    </form>
  );
}

export function MilkDialog({ open, onClose, edit, onSaved, onOpenExisting }: { open: boolean; onClose: () => void; edit?: Milk | null; onSaved: (m: Milk) => void; onOpenExisting?: (id: number, cow: string, date: string) => void }) {
  const tr = useT();
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={edit ? tr("Edit milk record") : tr("Log milk")}
      desc={edit ? `${edit.cow.tag}${edit.cow.name ? ` · ${edit.cow.name}` : ""}` : tr("One cow, one milking. You can edit it later.")}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <button type="submit" form="frm-milkform" className={`btn btn-primary${busy ? " is-loading" : ""}`} disabled={busy}>
            {edit ? tr("Save changes") : tr("Save record")}
          </button>
        </>
      }
    >
      {open && (
        <MilkForm
          key={edit?.id ?? "new"}
          edit={edit}
          formId="frm-milkform"
          onBusy={setBusy}
          onOpenExisting={onOpenExisting}
          onSaved={(m) => {
            onSaved(m);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
