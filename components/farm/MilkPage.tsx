"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { Btn, DataTable, EmptyState, Modal, Pager, SearchBox, SkeletonRows, type Col } from "@/components/console/ui";
import { qs, useApi, useToday, useUrlState } from "@/lib/console/hooks";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { api, ConsoleError, download, type ImportPreview, type Milk, type MilkSummary, type Page } from "@/lib/farm/api";
import { useFarm } from "./FarmShell";
import { FarmErrorState, localDay, MilkDialog, MilkForm } from "./bits";

const SOURCE: Record<string, string> = { web: tk("Web"), app: tk("App"), csv: "CSV" };

// ---------- CSV import: choose a file, check every row, then save the valid ones ----------
type Step = { kind: "pick" } | { kind: "checking" } | { kind: "preview"; file: File; p: ImportPreview } | { kind: "saving"; file: File; p: ImportPreview } | { kind: "done"; imported: number; skipped: number };

function ImportWizard({ open, onClose, onImported }: { open: boolean; onClose: () => void; onImported: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const plural = fm.plural;
  const [step, setStep] = useState<Step>({ kind: "pick" });
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setStep({ kind: "pick" });
      setErr("");
    }
  }, [open]);

  const send = (file: File, mode: "preview" | "commit") => {
    const form = new FormData();
    form.set("file", file);
    form.set("mode", mode);
    return api<ImportPreview & { imported?: number; skipped?: number }>("farm/milk/import/", { method: "POST", form });
  };
  const check = async (file: File) => {
    setErr("");
    if (!/\.(csv|txt)$/i.test(file.name)) return setErr(tr("Use a .csv file. In Excel: File, Save as, CSV UTF-8."));
    if (file.size > 1024 * 1024) return setErr(tr("The file is larger than 1 MB. Split it into smaller files."));
    setStep({ kind: "checking" });
    try {
      const p = await send(file, "preview");
      setStep({ kind: "preview", file, p });
    } catch (e) {
      setStep({ kind: "pick" });
      setErr(tr((e as ConsoleError).message));
    }
  };
  const commit = async () => {
    if (step.kind !== "preview") return;
    setStep({ kind: "saving", file: step.file, p: step.p });
    try {
      const r = await send(step.file, "commit");
      setStep({ kind: "done", imported: r.imported || 0, skipped: r.skipped || 0 });
      onImported();
    } catch (e) {
      setStep({ kind: "preview", file: step.file, p: step.p });
      toast.error(tr((e as ConsoleError).message));
    }
  };
  const busy = step.kind === "checking" || step.kind === "saving";
  const n = step.kind === "preview" || step.kind === "saving" ? step.p : null;
  const at = step.kind === "pick" || step.kind === "checking" ? 1 : step.kind === "done" ? 3 : 2;

  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      size="lg"
      title={tr("Import milk records")}
      desc={tr("From a spreadsheet saved as CSV. Nothing is saved until you confirm.")}
      footer={
        step.kind === "done" ? (
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {tr("Done")}
          </button>
        ) : n ? (
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setStep({ kind: "pick" })} disabled={busy}>
              {tr("Choose another file")}
            </button>
            <Btn busy={step.kind === "saving"} onClick={() => void commit()} disabled={!n.valid}>
              {n.valid ? tr("Import {records}", { records: plural(n.valid, "record") }) : tr("Nothing to import")}
            </Btn>
          </>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
        )
      }
    >
      <ol className="frm-steps" aria-label={tr("Steps")}>
        {[tr("Choose file"), tr("Check rows"), tr("Saved")].map((t, i) => (
          <li key={t} className={at === i + 1 ? "on" : ""} aria-current={at === i + 1 ? "step" : undefined}>
            <b>{i + 1}</b>
            {t}
          </li>
        ))}
      </ol>

      {(step.kind === "pick" || step.kind === "checking") && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            className={`frm-drop${over ? " is-over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void check(f);
            }}
          >
            <Icon name="upload" size={26} />
            <b>{step.kind === "checking" ? tr("Checking every row…") : tr("Drop your CSV here")}</b>
            <span className="small muted">{tr("Up to 2,000 rows and 1 MB")}</span>
            <label className={`btn btn-secondary btn-sm${busy ? " is-loading" : ""}`}>
              {tr("Choose a file")}
              <input
                ref={input}
                className="sr"
                type="file"
                accept=".csv,.txt,text/csv"
                disabled={busy}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void check(f);
                }}
              />
            </label>
          </div>
          {err && (
            <div className="alert alert-bad" role="alert">
              <Icon name="alert" size={18} />
              <div>
                <b>{tr("That file can't be imported")}</b>
                <p>{err}</p>
              </div>
            </div>
          )}
          <div className="alert alert-info">
            <Icon name="info" size={18} />
            <div>
              <b>{tr("Columns")}</b>
              <p>
                {/* The column names stay in English: they are what the file must contain. */}
                {tr("cow (a tag like CS-0042), date (YYYY-MM-DD), session (morning or evening), amount, and optionally unit (litres, kg, gallons, cups or ounces) and time (HH:MM). Only your own cows are accepted. A cow, day and session already recorded is skipped.")}
              </p>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => void download("farm/milk/template/", "cowsync-milk-template.csv").catch((e) => toast.error(tr((e as ConsoleError).message)))}>
            <Icon name="download" size={15} />
            {tr("Download the template")}
          </button>
        </div>
      )}

      {n && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="grid g3">
            <div className="card stat">
              <span className="k">{tr("Rows in file")}</span>
              <span className="v">{fm.num(n.rows)}</span>
            </div>
            <div className="card stat">
              <span className="k">{tr("Ready to import")}</span>
              <span className="v" style={{ color: "var(--ok)" }}>
                {fm.num(n.valid)}
              </span>
            </div>
            <div className="card stat">
              <span className="k">{tr("With problems")}</span>
              <span className="v" style={{ color: n.invalid ? "var(--bad)" : undefined }}>
                {fm.num(n.invalid)}
              </span>
            </div>
          </div>
          {n.errors.length > 0 && (
            <section aria-labelledby="frm-imp-errs">
              <h4 id="frm-imp-errs" style={{ marginBottom: 8 }}>
                {tr("Rows that will be skipped")}
              </h4>
              <div className="frm-errs tblwrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">{tr("Line")}</th>
                      <th scope="col">{tr("Column")}</th>
                      <th scope="col">{tr("Problem")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {n.errors.map((e) => (
                      <tr key={`${e.line}-${e.field}`}>
                        <td className="frm-num">{e.line}</td>
                        <td>{e.field || "–"}</td>
                        <td>{tr(e.message)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {n.invalid > n.errors.length && <p className="small muted">{tr("Showing the first {n} problems.", { n: n.errors.length })}</p>}
            </section>
          )}
          {n.sample.length > 0 && (
            <section aria-labelledby="frm-imp-ok">
              <h4 id="frm-imp-ok" style={{ marginBottom: 8 }}>
                {tr("First rows to be saved")}
              </h4>
              <div className="frm-errs tblwrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">{tr("Cow")}</th>
                      <th scope="col">{tr("Date")}</th>
                      <th scope="col">{tr("Session")}</th>
                      <th scope="col" className="r">
                        {tr("Amount")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {n.sample.map((r) => (
                      <tr key={r.line}>
                        <td>{r.cow}</td>
                        <td className="nowrap">{fm.day(r.date, true)}</td>
                        <td>{r.session === "evening" ? tr("Evening") : tr("Morning")}</td>
                        <td className="r frm-num">
                          {fm.num(r.amount, 1)} {r.unit === "liters" ? tr("L") : r.unit === "kilograms" ? tr("kg") : tr(r.unit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {step.kind === "done" && (
        <EmptyState
          art="sheet"
          title={tr("{records} imported", { records: plural(step.imported, "record") })}
          text={step.skipped ? (step.skipped === 1 ? tr("1 row with problems was skipped. Fix it in your file and import again; saved rows are never doubled.") : tr("{n} rows with problems were skipped. Fix them in your file and import again; saved rows are never doubled.", { n: fm.num(step.skipped) })) : tr("Every row was saved.")}
        />
      )}
    </Modal>
  );
}

// ---------- page ----------
export default function MilkPage() {
  const tr = useT();
  const fm = useFmt();
  const plural = fm.plural;
  const litresText = fm.litres;
  const fmtDay = fm.day;
  const fmtTime = fm.clock;
  const sessionText = (s: Milk["session"]) => (s === "evening" ? tr("Evening") : s === "morning" ? tr("Morning") : "–");
  const { ctx, scope } = useFarm();
  const { get, set } = useUrlState();
  const q = get("q");
  const cow = get("cow");
  const session = get("session");
  const from = get("from");
  const to = get("to");
  const farm = get("farm") || (scope ? String(scope) : "");
  const page = Number(get("page", "1")) || 1;
  const list = useApi<Page<Milk>>(qs("farm/milk/", { q, cow, session, from, to, farm, page }));
  const sum = useApi<MilkSummary>(qs("farm/milk/summary/", { farm }));
  const [edit, setEdit] = useState<Milk | null>(null);
  const [del, setDel] = useState<Milk | null>(null);
  const [busy, setBusy] = useState(false);
  const today = useToday(); // date picker limits in the farmer's own calendar (see useToday)
  const importOpen = get("import") === "1";
  const badRange = !!(from && to && from > to);

  const refresh = () => {
    list.reload();
    sum.reload();
  };
  // A duplicate milking: find the first record by its cow and day, then open it for editing.
  const openExisting = (id: number, cowRef: string, day: string) => {
    const hit = list.data?.results.find((m) => m.id === id);
    if (hit) return setEdit(hit);
    api<Page<Milk>>(qs("farm/milk/", { cow: cowRef, from: day, to: day, page_size: 10 }))
      .then((r) => {
        const m = r.results.find((x) => x.id === id);
        if (m) setEdit(m);
        else toast.error(tr("That record couldn't be opened. Find it in the records below."));
      })
      .catch((e) => toast.error(tr((e as ConsoleError).message)));
  };
  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(`farm/milk/${del.id}/`, { method: "DELETE" });
      toast.success(tr("Record deleted"), { description: `${del.cow.tag} · ${fmtDay(del.date, true)}` });
      setDel(null);
      refresh();
    } catch (e) {
      toast.error(tr((e as ConsoleError).message));
    } finally {
      setBusy(false);
    }
  };

  const s = sum.data;
  const rows = list.data?.results || [];
  const filtered = !!(q || cow || session || from || to);
  const cols: Col<Milk>[] = [
    { key: "date", head: tr("Date"), cell: (m) => <span className="nowrap">{fmtDay(m.date, true)}</span> },
    { key: "time", head: tr("Time"), cell: (m) => <span className="nowrap">{fmtTime(m.time) || "–"}</span> },
    {
      key: "cow",
      head: tr("Cow"),
      cell: (m) => (
        <Link className="frm-cowcell" href={`/farm/cows?open=${m.cow.id}`} style={{ textDecoration: "none" }}>
          <div>
            <b>{m.cow.tag}</b>
            <span className="small muted">{m.cow.name || tr(m.cow.breed)}</span>
          </div>
        </Link>
      ),
    },
    { key: "session", head: tr("Session"), cell: (m) => sessionText(m.session) },
    {
      key: "amount",
      head: tr("Amount"),
      className: "r",
      cell: (m) => (
        <span className="frm-num nowrap" title={m.unit === "litres" ? undefined : litresText(m.litres)}>
          {fm.num(m.amount, 1)} {tr(m.unit_text)}
        </span>
      ),
    },
    { key: "source", head: tr("Source"), cell: (m) => (m.source ? <span className="chip">{tr(SOURCE[m.source])}</span> : <span className="muted">–</span>) },
    {
      key: "act",
      head: "",
      className: "r",
      cell: (m) => (
        <div className="adm-row-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit(m)} aria-label={tr("Edit {name}", { name: `${m.cow.tag} ${fmtDay(m.date, true)}` })}>
            <Icon name="pen" size={15} />
          </button>
          <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setDel(m)} aria-label={tr("Delete {name}", { name: `${m.cow.tag} ${fmtDay(m.date, true)}` })}>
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
          <h1>{tr("Milk records")}</h1>
          <p className="muted">{tr("Every milking, cow by cow")}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={() => set({ import: 1 }, { resetPage: false })} disabled={!ctx.cows}>
            <Icon name="upload" size={16} />
            {tr("Import CSV")}
          </button>
        </div>
      </div>

      {!ctx.cows ? (
        <div className="card">
          <EmptyState
            art="pail"
            title={tr("Add cows to start logging milk")}
            text={tr("Milk is recorded per cow and milking. Add your cows first.")}
            action={
              <Link className="btn btn-secondary" href="/farm/cows?new=1">
                {tr("Go to cows")}
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid g4">
            {!s ? (
              [0, 1, 2, 3].map((k) => <div key={k} className="card sk adm-statsk" />)
            ) : (
              <>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-health">
                      <Icon name="milk" size={16} />
                    </span>
                    {tr("Today")}
                  </span>
                  <span className="v">
                    {fm.num(s.today_litres, 1)}
                    <small>{tr("L")}</small>
                  </span>
                  <span className="small muted">
                    {tr("{n} of {cows} logged", { n: fm.num(s.cows_logged_today), cows: plural(s.cows, "cow") })}
                  </span>
                </div>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-herd">
                      <Icon name="calendar" size={16} />
                    </span>
                    {tr("7-day average")}
                  </span>
                  <span className="v">
                    {fm.num(s.avg7, 1)}
                    <small>{tr("L/day")}</small>
                  </span>
                  {s.avg7_change_pct == null ? (
                    <span className="small muted">{tr("Not enough history to compare")}</span>
                  ) : (
                    <span className={`trend ${s.avg7_change_pct >= 0 ? "up" : "down"}`}>
                      <Icon name={s.avg7_change_pct >= 0 ? "trend" : "trenddown"} size={14} />
                      {tr("{pct}% vs the week before", { pct: `${s.avg7_change_pct >= 0 ? "+" : ""}${s.avg7_change_pct}` })}
                    </span>
                  )}
                </div>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-brand">
                      <Icon name="star" size={16} />
                    </span>
                    {tr("Top producer")}
                  </span>
                  {s.top ? (
                    <>
                      <span className="v" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {s.top.cow.tag}
                      </span>
                      <span className="small muted">{tr("{amount} a day this week", { amount: litresText(s.top.cow.milk_per_day) })}</span>
                    </>
                  ) : (
                    <>
                      <span className="v">–</span>
                      <span className="small muted">{tr("No records this week")}</span>
                    </>
                  )}
                </div>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-alert">
                      <Icon name="trenddown" size={16} />
                    </span>
                    {tr("Below usual")}
                  </span>
                  <span className="v">{fm.num(s.below_usual.length)}</span>
                  <span className="small muted">{s.below_usual.length ? tr("Under 70% of their 7-day average") : tr("Every cow is near her usual")}</span>
                </div>
              </>
            )}
          </div>

          <div className="card">
            <div className="card-h">
              <div>
                <h3>{tr("Log a milking")}</h3>
                <p>{tr("One cow at a time. The session and date stay set for the next cow.")}</p>
              </div>
            </div>
            <div className="card-b">
              <MilkForm compact onSaved={refresh} onOpenExisting={openExisting} />
            </div>
          </div>

          {s && s.below_usual.length > 0 && (
            <div className="card">
              <div className="card-h">
                <div>
                  <h3>{tr("Cows below their usual")}</h3>
                  <p>{tr("Their last full day was well under their 7-day average. Worth a health check.")}</p>
                </div>
              </div>
              <div className="card-b">
                <ul className="frm-ul">
                  {s.below_usual.map((b) => (
                    <li key={b.cow_id}>
                      <span className="thumb tone-alert" style={{ background: "var(--t-bg)", color: "var(--t)" }}>
                        <Icon name="trenddown" size={16} />
                      </span>
                      <span>
                        <b style={{ display: "block" }}>{b.label || b.tag}</b>
                        <span className="small muted">
                          {b.data.litres != null && b.data.average != null ? tr("{amount} on {day}, usually {usual}", { amount: litresText(b.data.litres), day: fmtDay(b.data.day || null), usual: litresText(b.data.average) }) : tr("Below her usual")}
                        </span>
                      </span>
                      <Link className="btn btn-ghost btn-sm" href={`/farm/cows?open=${b.cow_id}`}>
                        {tr("Open")}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-h">
              <div>
                <h3>{tr("Records")}</h3>
                <p>{list.data ? plural(list.data.count, "record") : tr("Loading")}</p>
              </div>
            </div>
            <div className="toolbar frm-filters adm-acttools">
              <SearchBox value={q} onChange={(v) => set({ q: v })} placeholder={tr("Cow tag, name or breed")} label={tr("Search records")} />
              <select className="select" aria-label={tr("Session")} value={session} onChange={(e) => set({ session: e.target.value })}>
                <option value="">{tr("Both sessions")}</option>
                <option value="morning">{tr("Morning")}</option>
                <option value="evening">{tr("Evening")}</option>
              </select>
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
              <label className="adm-datef">
                {tr("From")}
                <input type="date" value={from} max={to || today || undefined} aria-invalid={badRange || undefined} onChange={(e) => set({ from: e.target.value })} />
              </label>
              <label className="adm-datef">
                {tr("To")}
                <input type="date" value={to} min={from || undefined} max={today || undefined} aria-invalid={badRange || undefined} onChange={(e) => set({ to: e.target.value })} />
              </label>
              {cow && (
                <button type="button" className="chipbtn on" onClick={() => set({ cow: null })} aria-label={tr("Showing {cow} only. Show all cows", { cow })}>
                  {cow}
                  <Icon name="x" size={13} />
                </button>
              )}
            </div>
            {badRange && (
              <p className="small" style={{ color: "var(--bad)", padding: "0 16px 8px" }} role="alert">
                {tr("The start date is after the end date.")}
              </p>
            )}
            {list.error && !list.data ? (
              <FarmErrorState error={list.error} onRetry={list.reload} />
            ) : !list.data ? (
              <SkeletonRows rows={6} cols={5} />
            ) : rows.length === 0 ? (
              filtered ? (
                <EmptyState
                  art="hoofprints"
                  title={tr("No records match")}
                  text={tr("Try another cow, session or dates, or clear the filters.")}
                  action={
                    <button type="button" className="btn btn-secondary" onClick={() => set({ q: null, cow: null, session: null, from: null, to: null })}>
                      {tr("Clear filters")}
                    </button>
                  }
                />
              ) : (
                <EmptyState art="pail" title={tr("No milk records yet")} text={tr("Use the form above for each milking, or import past records from a spreadsheet.")} />
              )
            ) : (
              <>
                <DataTable
                  rows={rows}
                  cols={cols}
                  label={tr("Milk records")}
                  onOpen={(m) => setEdit(m)}
                  title={(m) => `${m.cow.tag}${m.cow.name ? ` · ${m.cow.name}` : ""}`}
                  sub={(m) => `${fmtDay(m.date, true)} · ${sessionText(m.session)}${m.time ? ` · ${fmtTime(m.time)}` : ""}`}
                  trail={(m) => (
                    <b className="frm-num">
                      {fm.num(m.amount, 1)} {tr(m.unit_text)}
                    </b>
                  )}
                />
                <Pager page={list.data.page} pages={list.data.pages} count={list.data.count} noun={tr("records")} onPage={(p) => set({ page: p }, { resetPage: false })} />
              </>
            )}
          </div>
        </>
      )}

      <MilkDialog open={!!edit} edit={edit} onClose={() => setEdit(null)} onSaved={refresh} />
      <Modal
        open={!!del}
        alert
        size="sm"
        onClose={() => setDel(null)}
        busy={busy}
        title={tr("Delete this record?")}
        desc={del ? `${del.cow.tag} · ${fmtDay(del.date, true)} · ${sessionText(del.session)} · ${fm.num(del.amount, 1)} ${tr(del.unit_text)}` : undefined}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDel(null)} disabled={busy}>
              {tr("Keep it")}
            </button>
            <Btn busy={busy} className="btn-danger" onClick={() => void remove()}>
              {tr("Delete record")}
            </Btn>
          </>
        }
      >
        <p>{tr("Totals and charts update straight away. This can't be undone.")}</p>
      </Modal>
      <ImportWizard open={importOpen} onClose={() => set({ import: null }, { resetPage: false })} onImported={refresh} />
    </>
  );
}
