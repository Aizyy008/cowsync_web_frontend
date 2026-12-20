"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type Page, type Query, type QueryDetail } from "@/lib/admin/api";
// import { fmtWhen, qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { useAdmin } from "../AdminShell";
import { ExportMenu } from "../ExportMenu";
import { Avatar, Btn, EmptyState, ErrorState, Modal, Pager, SearchBox, SkeletonRows } from "../ui";

type List = Page<Query> & { counts: { all: number; open: number; solved: number } };

function Thread({ id, onChanged, onDeleted }: { id: number; onChanged: () => void; onDeleted: () => void }) {
  const tr = useT();
  const fmtWhen = useFmt().when;
  const { data, error, reload } = useApi<QueryDetail>(`admin/queries/${id}/`);
  const [text, setText] = useState("");
  const [solve, setSolve] = useState(true);
  const [err, setErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const send = useAction();
  const status = useAction();
  const del = useAction();
  useEffect(() => {
    setText("");
    setErr("");
    setSolve(true);
  }, [id]);
  const q = data && data.id === id ? data : null;
  if (error && !q) return <ErrorState error={error} onRetry={reload} />;
  if (!q) return <SkeletonRows rows={4} cols={2} />;
  const open = q.status === "US";
  return (
    <>
      <div className="adm-dhead" style={{ paddingInlineEnd: 0, justifyContent: "space-between", flexWrap: "wrap" }}>
        <div className="cellflex">
          <Avatar name={q.name || tr("Visitor")} size="" />
          <div>
            <h2 style={{ fontSize: 18 }}>{q.name || tr("Visitor")}</h2>
            <span className="cellsub">{q.email_masked ? <bdi>{q.email_masked}</bdi> : tr("No email given")}</span>
          </div>
        </div>
        <div className="actions">
          <span className={`chip ${open ? "chip-info" : "chip-ok"}`}>{open ? tr("Open") : tr("Solved")}</span>
          <Btn
            className="btn-secondary btn-sm"
            busy={status.busy}
            onClick={() =>
              status.run(async () => {
                try {
                  await api(`admin/queries/${q.id}/`, { method: "PATCH", body: { status: open ? "S" : "US" } });
                  toast.success(open ? tr("Marked as solved") : tr("Reopened"));
                  reload();
                  onChanged();
                } catch (e) {
                  toast.error((e as AdminError).message);
                }
              })
            }
          >
            <Icon name={open ? "check" : "refresh"} size={15} />
            {open ? tr("Mark solved") : tr("Reopen")}
          </Btn>
          <button type="button" className="iconbtn" aria-label={tr("Delete this query")} onClick={() => setConfirmDel(true)}>
            <Icon name="trash" size={17} />
          </button>
        </div>
      </div>
      {(q.created_at || q.read_at || q.answered_at || q.solved_at) && (
        <ol className="adm-qtl" aria-label={tr("What the sender sees on their status page")}>
          {(
            [
              [tk("Received"), q.created_at],
              [tk("Read"), q.read_at],
              [tk("Answered"), q.answered_at],
              [tk("Solved"), q.solved_at],
            ] as const
          ).map(([k, at]) => (
            <li key={k} className={at ? "done" : ""}>
              <b>{tr(k)}</b>
              <span className="small muted">{at ? fmtWhen(at) : tr("Not yet")}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="adm-msg" dir="auto">{q.message}</div>
      {q.replies.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h4>{tr("Replies sent")}</h4>
          {q.replies.map((r, i) => (
            <div key={i} className="adm-reply">
              <span className="small muted">
                {r.by || tr("Admin")}
                {r.at ? ` · ${fmtWhen(r.at)}` : ""}
              </span>
              <p dir="auto">{r.text}</p>
            </div>
          ))}
        </div>
      )}
      <div className="field">
        <label className="label" htmlFor={`reply-${q.id}`}>
          {tr("Reply by email")}<em aria-hidden="true">*</em>
        </label>
        <textarea id={`reply-${q.id}`} className="textarea" maxLength={5000} placeholder={tr("Write your reply…")} value={text} onChange={(e) => (setText(e.target.value), setErr(""))} aria-describedby={err ? `reply-${q.id}-e` : `reply-${q.id}-h`} disabled={!q.email_masked} />
        {err ? (
          <span className="err" id={`reply-${q.id}-e`} role="alert">
            <Icon name="alert" size={14} />
            {tr(err)}
          </span>
        ) : (
          <span className="hint" id={`reply-${q.id}-h`}>
            {q.email_masked ? tr("Goes only to {email}, the address they wrote from.", { email: q.email_masked }) : tr("This query has no email address, so it can't be answered by email.")}
          </span>
        )}
      </div>
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <label className="check">
          <input type="checkbox" checked={solve} onChange={(e) => setSolve(e.target.checked)} />
          {tr("Mark solved after sending")}
        </label>
        <Btn
          busy={send.busy}
          disabled={!q.email_masked}
          onClick={() =>
            send.run(async () => {
              if (text.trim().length < 2) return setErr(tk("Write a reply before sending."));
              try {
                await api(`admin/queries/${q.id}/reply/`, { method: "POST", body: { message: text.trim(), solve } });
                toast.success(tr("Reply sent"), { description: tr("Emailed to {email}.", { email: q.email_masked }) });
                setText("");
                reload();
                onChanged();
              } catch (e) {
                const a = e as AdminError;
                setErr(a.fields.message || a.message);
              }
            })
          }
        >
          <Icon name="send" size={16} />
          {tr("Send reply")}
        </Btn>
      </div>
      <Modal
        open={confirmDel}
        alert
        size="sm"
        busy={del.busy}
        onClose={() => setConfirmDel(false)}
        title={q.name ? tr("Delete the query from {name}?", { name: q.name }) : tr("Delete the query from this visitor?")}
        desc={tr("The message and its reply history are removed. This can't be undone.")}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmDel(false)} disabled={del.busy}>
              {tr("Cancel")}
            </button>
            <Btn
              className="btn-danger"
              busy={del.busy}
              onClick={() =>
                del.run(async () => {
                  try {
                    await api(`admin/queries/${q.id}/`, { method: "DELETE" });
                    toast.success(tr("Query deleted"));
                    setConfirmDel(false);
                    onDeleted();
                  } catch (e) {
                    toast.error((e as AdminError).message);
                  }
                })
              }
            >
              {tr("Delete")}
            </Btn>
          </>
        }
      />
    </>
  );
}

export default function Support() {
  const url = useUrlState();
  const tr = useT();
  const fm = useFmt();
  const { refreshCounts } = useAdmin();
  const status = ["US", "S"].includes(url.get("status")) ? url.get("status") : "";
  const q = url.get("q");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const openId = parseInt(url.get("open"), 10) || null;
  const { data, error, reload } = useApi<List>(qs("admin/queries/", { status, q, page }));
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 767px)");
    const set = () => setPhone(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);
  // On wide screens, open the first query so the reading pane is never blank.
  useEffect(() => {
    if (!phone && !openId && data?.results.length) url.set({ open: data.results[0].id }, { resetPage: false });
  }, [phone, openId, data, url]);

  const changed = () => {
    reload();
    refreshCounts();
  };
  const select = (id: number) => url.set({ open: id }, { resetPage: false });
  const c = data?.counts;
  const inboxSolo = !!data && data.results.length === 0 && !openId;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Support queries")}</h1>
          <p>{c ? tr("{open} open · {solved} solved", { open: fm.num(c.open ?? 0), solved: fm.num(c.solved ?? 0) }) : tr("Loading the inbox…")}</p>
        </div>
        <div className="actions">
          <ExportMenu path="admin/export/queries/" params={{ q, status }} noun={tk("support queries")} personal dateRange />
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        {error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : (
          <div className={`adm-inbox${inboxSolo ? " is-solo" : ""}`}>
            <div className="adm-inbox-list">
              {/* Was style={{ flexDirection: "column", alignItems: "stretch" }}: in a column, the toolbar's "flex: 1 1 220px" made the search box 220px tall. */}
              <div className="toolbar adm-inbox-tools">
                <SearchBox value={q} onChange={(v) => url.set({ q: v, open: null })} placeholder={tr("Search name or message")} label={tr("Search queries")} />
                <div className="seg" role="group" aria-label={tr("Filter by status")}>
                  {[
                    ["", tk("All")],
                    ["US", tk("Open")],
                    ["S", tk("Solved")],
                  ].map(([k, label]) => (
                    <button key={k} type="button" className={status === k ? "on" : ""} aria-pressed={status === k} onClick={() => url.set({ status: k || null, open: null })}>
                      {tr(label)}
                    </button>
                  ))}
                </div>
              </div>
              {!data ? (
                <SkeletonRows rows={5} cols={1} />
              ) : data.results.length === 0 ? (
                q || status ? (
                  <EmptyState art="search" title={tr("Nothing matches")} text={tr("Try other words, or show all queries.")} action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, status: null })}>{tr("Show all")}</button>} />
                ) : (
                  <EmptyState art="support" title={tr("Inbox zero")} text={tr("No one has written in yet. Messages from the contact page land here.")} />
                )
              ) : (
                <>
                  <div className="adm-inbox-items" role="list" aria-label={tr("Queries")}>
                    {data.results.map((it) => (
                      <button key={it.id} type="button" role="listitem" className={`adm-qitem${openId === it.id ? " on" : ""}`} aria-current={openId === it.id || undefined} onClick={() => select(it.id)}>
                        <Avatar name={it.name || tr("Visitor")} />
                        <span className="adm-mi">
                          <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <b>{it.name || tr("Visitor")}</b>
                            <span className={`chip ${it.status === "US" ? "chip-info" : "chip-ok"}`}>{it.status === "US" ? tr("Open") : tr("Solved")}</span>
                          </span>
                          <p dir="auto">{it.message}</p>
                        </span>
                      </button>
                    ))}
                  </div>
                  <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("queries")} onPage={(p) => url.set({ page: p, open: null })} />
                </>
              )}
            </div>
            {/* With nothing in the list, "Pick a query" beside "Inbox zero" said two things and squeezed the list; the list now fills the card. */}
            {!inboxSolo && (
              <section className="adm-qdetail" aria-label={tr("Selected query")}>
                {openId && !phone ? <Thread id={openId} onChanged={changed} onDeleted={() => (url.set({ open: null }, { resetPage: false }), changed())} /> : <EmptyState art="letter" title={tr("Pick a query")} text={tr("Choose a message in the list to read it and reply.")} />}
              </section>
            )}
          </div>
        )}
      </div>
      {phone && (
        <Modal open={!!openId} onClose={() => url.set({ open: null }, { resetPage: false })} title={tr("Support query")} size="lg">
          {openId && <Thread id={openId} onChanged={changed} onDeleted={() => (url.set({ open: null }, { resetPage: false }), changed())} />}
        </Modal>
      )}
    </>
  );
}
