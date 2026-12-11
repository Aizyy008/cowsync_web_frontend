"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { Btn, DataTable, EmptyState, Modal, Pager, SearchBox, SkeletonRows, type Col } from "@/components/console/ui";
import { qs, useApi, useUrlState } from "@/lib/console/hooks";
import { api, ConsoleError, download, litresText, plural, type ImportPreview, type Milk, type MilkSummary, type Page } from "@/lib/farm/api";
import { useFarm } from "./FarmShell";
import { FarmErrorState, fmtDay, fmtTime, localDay, MilkDialog, MilkForm } from "./bits";

const SOURCE: Record<string, string> = { web: "Web", app: "App", csv: "CSV" };

// ---------- CSV import: choose a file, check every row, then save the valid ones ----------
type Step = { kind: "pick" } | { kind: "checking" } | { kind: "preview"; file: File; p: ImportPreview } | { kind: "saving"; file: File; p: ImportPreview } | { kind: "done"; imported: number; skipped: number };

function ImportWizard({ open, onClose, onImported }: { open: boolean; onClose: () => void; onImported: () => void }) {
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
    if (!/\.(csv|txt)$/i.test(file.name)) return setErr("Use a .csv file. In Excel: File, Save as, CSV UTF-8.");
    if (file.size > 1024 * 1024) return setErr("The file is larger than 1 MB. Split it into smaller files.");
    setStep({ kind: "checking" });
    try {
      const p = await send(file, "preview");
      setStep({ kind: "preview", file, p });
    } catch (e) {
      setStep({ kind: "pick" });
      setErr((e as ConsoleError).message);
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
      toast.error((e as ConsoleError).message);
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
      title="Import milk records"
      desc="From a spreadsheet saved as CSV. Nothing is saved until you confirm."
      footer={
        step.kind === "done" ? (
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        ) : n ? (
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setStep({ kind: "pick" })} disabled={busy}>
              Choose another file
            </button>
            <Btn busy={step.kind === "saving"} onClick={() => void commit()} disabled={!n.valid}>
              {n.valid ? `Import ${plural(n.valid, "record")}` : "Nothing to import"}
            </Btn>
          </>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
        )
      }
    >
      <ol className="frm-steps" aria-label="Steps">
        {["Choose file", "Check rows", "Saved"].map((t, i) => (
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
            <b>{step.kind === "checking" ? "Checking every row…" : "Drop your CSV here"}</b>
            <span className="small muted">Up to 2,000 rows and 1 MB</span>
            <label className={`btn btn-secondary btn-sm${busy ? " is-loading" : ""}`}>
              Choose a file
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
                <b>That file can&apos;t be imported</b>
                <p>{err}</p>
              </div>
            </div>
          )}
          <div className="alert alert-info">
            <Icon name="info" size={18} />
            <div>
              <b>Columns</b>
              <p>
                cow (a tag like CS-0042), date (YYYY-MM-DD), session (morning or evening), amount, and optionally unit (litres, kg, gallons, cups or ounces) and time (HH:MM). Only your own cows are accepted. A
                cow, day and session already recorded is skipped.
              </p>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => void download("farm/milk/template/", "cowsync-milk-template.csv").catch((e) => toast.error((e as ConsoleError).message))}>
            <Icon name="download" size={15} />
            Download the template
          </button>
        </div>
      )}

      {n && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="grid g3">
            <div className="card stat">
              <span className="k">Rows in file</span>
              <span className="v">{n.rows}</span>
            </div>
            <div className="card stat">
              <span className="k">Ready to import</span>
              <span className="v" style={{ color: "var(--ok)" }}>
                {n.valid}
              </span>
            </div>
            <div className="card stat">
              <span className="k">With problems</span>
              <span className="v" style={{ color: n.invalid ? "var(--bad)" : undefined }}>
                {n.invalid}
              </span>
            </div>
          </div>
          {n.errors.length > 0 && (
            <section aria-labelledby="frm-imp-errs">
              <h4 id="frm-imp-errs" style={{ marginBottom: 8 }}>
                Rows that will be skipped
              </h4>
              <div className="frm-errs tblwrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">Line</th>
                      <th scope="col">Column</th>
                      <th scope="col">Problem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {n.errors.map((e) => (
                      <tr key={`${e.line}-${e.field}`}>
                        <td className="frm-num">{e.line}</td>
                        <td>{e.field || "–"}</td>
                        <td>{e.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {n.invalid > n.errors.length && <p className="small muted">Showing the first {n.errors.length} problems.</p>}
            </section>
          )}
          {n.sample.length > 0 && (
            <section aria-labelledby="frm-imp-ok">
              <h4 id="frm-imp-ok" style={{ marginBottom: 8 }}>
                First rows to be saved
              </h4>
              <div className="frm-errs tblwrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">Cow</th>
                      <th scope="col">Date</th>
                      <th scope="col">Session</th>
                      <th scope="col" className="r">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {n.sample.map((r) => (
                      <tr key={r.line}>
                        <td>{r.cow}</td>
                        <td className="nowrap">{fmtDay(r.date, true)}</td>
                        <td>{r.session === "evening" ? "Evening" : "Morning"}</td>
                        <td className="r frm-num">
                          {r.amount} {r.unit === "liters" ? "L" : r.unit === "kilograms" ? "kg" : r.unit}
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
          title={`${plural(step.imported, "record")} imported`}
          text={step.skipped ? `${plural(step.skipped, "row")} with problems ${step.skipped === 1 ? "was" : "were"} skipped. Fix ${step.skipped === 1 ? "it" : "them"} in your file and import again; saved rows are never doubled.` : "Every row was saved."}
        />
      )}
    </Modal>
  );
}

// ---------- page ----------
export default function MilkPage() {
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
        else toast.error("That record couldn't be opened. Find it in the records below.");
      })
      .catch((e) => toast.error((e as ConsoleError).message));
  };
  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(`farm/milk/${del.id}/`, { method: "DELETE" });
      toast.success("Record deleted", { description: `${del.cow.tag} · ${fmtDay(del.date, true)}` });
      setDel(null);
      refresh();
    } catch (e) {
      toast.error((e as ConsoleError).message);
    } finally {
      setBusy(false);
    }
  };

  const s = sum.data;
  const rows = list.data?.results || [];
  const filtered = !!(q || cow || session || from || to);
  const cols: Col<Milk>[] = [
    { key: "date", head: "Date", cell: (m) => <span className="nowrap">{fmtDay(m.date, true)}</span> },
    { key: "time", head: "Time", cell: (m) => <span className="nowrap">{fmtTime(m.time) || "–"}</span> },
    {
      key: "cow",
      head: "Cow",
      cell: (m) => (
        <Link className="frm-cowcell" href={`/farm/cows?open=${m.cow.id}`} style={{ textDecoration: "none" }}>
          <div>
            <b>{m.cow.tag}</b>
            <span className="small muted">{m.cow.name || m.cow.breed}</span>
          </div>
        </Link>
      ),
    },
    { key: "session", head: "Session", cell: (m) => (m.session === "evening" ? "Evening" : m.session === "morning" ? "Morning" : "–") },
    {
      key: "amount",
      head: "Amount",
      className: "r",
      cell: (m) => (
        <span className="frm-num nowrap" title={m.unit === "litres" ? undefined : `${m.litres} L`}>
          {m.amount} {m.unit_text}
        </span>
      ),
    },
    { key: "source", head: "Source", cell: (m) => (m.source ? <span className="chip">{SOURCE[m.source]}</span> : <span className="muted">–</span>) },
    {
      key: "act",
      head: "",
      className: "r",
      cell: (m) => (
        <div className="adm-row-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit(m)} aria-label={`Edit ${m.cow.tag} ${fmtDay(m.date, true)}`}>
            <Icon name="pen" size={15} />
          </button>
          <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setDel(m)} aria-label={`Delete ${m.cow.tag} ${fmtDay(m.date, true)}`}>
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
          <h1>Milk records</h1>
          <p className="muted">Every milking, cow by cow</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={() => set({ import: 1 }, { resetPage: false })} disabled={!ctx.cows}>
            <Icon name="upload" size={16} />
            Import CSV
          </button>
        </div>
      </div>

      {!ctx.cows ? (
        <div className="card">
          <EmptyState
            art="pail"
            title="Add cows to start logging milk"
            text="Milk is recorded per cow and milking. Add your cows first."
            action={
              <Link className="btn btn-secondary" href="/farm/cows?new=1">
                Go to cows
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
                    Today
                  </span>
                  <span className="v">
                    {s.today_litres.toLocaleString("en-US")}
                    <small>L</small>
                  </span>
                  <span className="small muted">
                    {s.cows_logged_today} of {plural(s.cows, "cow")} logged
                  </span>
                </div>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-herd">
                      <Icon name="calendar" size={16} />
                    </span>
                    7-day average
                  </span>
                  <span className="v">
                    {s.avg7.toLocaleString("en-US")}
                    <small>L/day</small>
                  </span>
                  {s.avg7_change_pct == null ? (
                    <span className="small muted">Not enough history to compare</span>
                  ) : (
                    <span className={`trend ${s.avg7_change_pct >= 0 ? "up" : "down"}`}>
                      <Icon name={s.avg7_change_pct >= 0 ? "trend" : "trenddown"} size={14} />
                      {s.avg7_change_pct >= 0 ? "+" : ""}
                      {s.avg7_change_pct}% vs the week before
                    </span>
                  )}
                </div>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-brand">
                      <Icon name="star" size={16} />
                    </span>
                    Top producer
                  </span>
                  {s.top ? (
                    <>
                      <span className="v" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {s.top.cow.tag}
                      </span>
                      <span className="small muted">{litresText(s.top.cow.milk_per_day)} a day this week</span>
                    </>
                  ) : (
                    <>
                      <span className="v">–</span>
                      <span className="small muted">No records this week</span>
                    </>
                  )}
                </div>
                <div className="card stat">
                  <span className="k">
                    <span className="ib tone-alert">
                      <Icon name="trenddown" size={16} />
                    </span>
                    Below usual
                  </span>
                  <span className="v">{s.below_usual.length}</span>
                  <span className="small muted">{s.below_usual.length ? "Under 70% of their 7-day average" : "Every cow is near her usual"}</span>
                </div>
              </>
            )}
          </div>

          <div className="card">
            <div className="card-h">
              <div>
                <h3>Log a milking</h3>
                <p>One cow at a time. The session and date stay set for the next cow.</p>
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
                  <h3>Cows below their usual</h3>
                  <p>Their last full day was well under their 7-day average. Worth a health check.</p>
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
                          {b.data.litres != null && b.data.average != null ? `${litresText(b.data.litres)} on ${fmtDay(b.data.day || null)}, usually ${litresText(b.data.average)}` : "Below her usual"}
                        </span>
                      </span>
                      <Link className="btn btn-ghost btn-sm" href={`/farm/cows?open=${b.cow_id}`}>
                        Open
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
                <h3>Records</h3>
                <p>{list.data ? plural(list.data.count, "record") : "Loading"}</p>
              </div>
            </div>
            <div className="toolbar frm-filters adm-acttools">
              <SearchBox value={q} onChange={(v) => set({ q: v })} placeholder="Cow tag, name or breed" label="Search records" />
              <select className="select" aria-label="Session" value={session} onChange={(e) => set({ session: e.target.value })}>
                <option value="">Both sessions</option>
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
              </select>
              {ctx.farms.length > 1 && (
                <select className="select" aria-label="Farm" value={farm} onChange={(e) => set({ farm: e.target.value })}>
                  <option value="">All farms</option>
                  {ctx.farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              )}
              <label className="adm-datef">
                From
                <input type="date" value={from} max={to || localDay()} aria-invalid={badRange || undefined} onChange={(e) => set({ from: e.target.value })} />
              </label>
              <label className="adm-datef">
                To
                <input type="date" value={to} min={from || undefined} max={localDay()} aria-invalid={badRange || undefined} onChange={(e) => set({ to: e.target.value })} />
              </label>
              {cow && (
                <button type="button" className="chipbtn on" onClick={() => set({ cow: null })} aria-label={`Showing ${cow} only. Show all cows`}>
                  {cow}
                  <Icon name="x" size={13} />
                </button>
              )}
            </div>
            {badRange && (
              <p className="small" style={{ color: "var(--bad)", padding: "0 16px 8px" }} role="alert">
                The start date is after the end date.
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
                  title="No records match"
                  text="Try another cow, session or dates, or clear the filters."
                  action={
                    <button type="button" className="btn btn-secondary" onClick={() => set({ q: null, cow: null, session: null, from: null, to: null })}>
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <EmptyState art="pail" title="No milk records yet" text="Use the form above for each milking, or import past records from a spreadsheet." />
              )
            ) : (
              <>
                <DataTable
                  rows={rows}
                  cols={cols}
                  label="Milk records"
                  onOpen={(m) => setEdit(m)}
                  title={(m) => `${m.cow.tag}${m.cow.name ? ` · ${m.cow.name}` : ""}`}
                  sub={(m) => `${fmtDay(m.date, true)} · ${m.session === "evening" ? "Evening" : "Morning"}${m.time ? ` · ${fmtTime(m.time)}` : ""}`}
                  trail={(m) => (
                    <b className="frm-num">
                      {m.amount} {m.unit_text}
                    </b>
                  )}
                />
                <Pager page={list.data.page} pages={list.data.pages} count={list.data.count} noun="records" onPage={(p) => set({ page: p }, { resetPage: false })} />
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
        title="Delete this record?"
        desc={del ? `${del.cow.tag} · ${fmtDay(del.date, true)} · ${del.session === "evening" ? "Evening" : "Morning"} · ${del.amount} ${del.unit_text}` : undefined}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDel(null)} disabled={busy}>
              Keep it
            </button>
            <Btn busy={busy} className="btn-danger" onClick={() => void remove()}>
              Delete record
            </Btn>
          </>
        }
      >
        <p>Totals and charts update straight away. This can&apos;t be undone.</p>
      </Modal>
      <ImportWizard open={importOpen} onClose={() => set({ import: null }, { resetPage: false })} onImported={refresh} />
    </>
  );
}
