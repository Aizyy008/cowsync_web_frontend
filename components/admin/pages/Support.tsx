"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type Page, type Query, type QueryDetail } from "@/lib/admin/api";
import { fmtWhen, qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { useAdmin } from "../AdminShell";
import { ExportMenu } from "../ExportMenu";
import { Avatar, Btn, EmptyState, ErrorState, Modal, Pager, SearchBox, SkeletonRows } from "../ui";

type List = Page<Query> & { counts: { all: number; open: number; solved: number } };

function Thread({ id, onChanged, onDeleted }: { id: number; onChanged: () => void; onDeleted: () => void }) {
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
      <div className="adm-dhead" style={{ paddingRight: 0, justifyContent: "space-between", flexWrap: "wrap" }}>
        <div className="cellflex">
          <Avatar name={q.name || "Visitor"} size="" />
          <div>
            <h2 style={{ fontSize: 18 }}>{q.name || "Visitor"}</h2>
            <span className="cellsub">{q.email_masked || "No email given"}</span>
          </div>
        </div>
        <div className="actions">
          <span className={`chip ${open ? "chip-info" : "chip-ok"}`}>{open ? "Open" : "Solved"}</span>
          <Btn
            className="btn-secondary btn-sm"
            busy={status.busy}
            onClick={() =>
              status.run(async () => {
                try {
                  await api(`admin/queries/${q.id}/`, { method: "PATCH", body: { status: open ? "S" : "US" } });
                  toast.success(open ? "Marked as solved" : "Reopened");
                  reload();
                  onChanged();
                } catch (e) {
                  toast.error((e as AdminError).message);
                }
              })
            }
          >
            <Icon name={open ? "check" : "refresh"} size={15} />
            {open ? "Mark solved" : "Reopen"}
          </Btn>
          <button type="button" className="iconbtn" aria-label="Delete this query" onClick={() => setConfirmDel(true)}>
            <Icon name="trash" size={17} />
          </button>
        </div>
      </div>
      {(q.created_at || q.read_at || q.answered_at || q.solved_at) && (
        <ol className="adm-qtl" aria-label="What the sender sees on their status page">
          {(
            [
              ["Received", q.created_at],
              ["Read", q.read_at],
              ["Answered", q.answered_at],
              ["Solved", q.solved_at],
            ] as const
          ).map(([k, at]) => (
            <li key={k} className={at ? "done" : ""}>
              <b>{k}</b>
              <span className="small muted">{at ? fmtWhen(at) : "Not yet"}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="adm-msg">{q.message}</div>
      {q.replies.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h4>Replies sent</h4>
          {q.replies.map((r, i) => (
            <div key={i} className="adm-reply">
              <span className="small muted">
                {r.by || "Admin"}
                {r.at ? ` · ${fmtWhen(r.at)}` : ""}
              </span>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      )}
      <div className="field">
        <label className="label" htmlFor={`reply-${q.id}`}>
          Reply by email<em aria-hidden="true">*</em>
        </label>
        <textarea id={`reply-${q.id}`} className="textarea" maxLength={5000} placeholder="Write your reply…" value={text} onChange={(e) => (setText(e.target.value), setErr(""))} aria-describedby={err ? `reply-${q.id}-e` : `reply-${q.id}-h`} disabled={!q.email_masked} />
        {err ? (
          <span className="err" id={`reply-${q.id}-e`} role="alert">
            <Icon name="alert" size={14} />
            {err}
          </span>
        ) : (
          <span className="hint" id={`reply-${q.id}-h`}>
            {q.email_masked ? `Goes only to ${q.email_masked}, the address they wrote from.` : "This query has no email address, so it can't be answered by email."}
          </span>
        )}
      </div>
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <label className="check">
          <input type="checkbox" checked={solve} onChange={(e) => setSolve(e.target.checked)} />
          Mark solved after sending
        </label>
        <Btn
          busy={send.busy}
          disabled={!q.email_masked}
          onClick={() =>
            send.run(async () => {
              if (text.trim().length < 2) return setErr("Write a reply before sending.");
              try {
                await api(`admin/queries/${q.id}/reply/`, { method: "POST", body: { message: text.trim(), solve } });
                toast.success("Reply sent", { description: `Emailed to ${q.email_masked}.` });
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
          Send reply
        </Btn>
      </div>
      <Modal
        open={confirmDel}
        alert
        size="sm"
        busy={del.busy}
        onClose={() => setConfirmDel(false)}
        title={`Delete the query from ${q.name || "this visitor"}?`}
        desc="The message and its reply history are removed. This can't be undone."
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmDel(false)} disabled={del.busy}>
              Cancel
            </button>
            <Btn
              className="btn-danger"
              busy={del.busy}
              onClick={() =>
                del.run(async () => {
                  try {
                    await api(`admin/queries/${q.id}/`, { method: "DELETE" });
                    toast.success("Query deleted");
                    setConfirmDel(false);
                    onDeleted();
                  } catch (e) {
                    toast.error((e as AdminError).message);
                  }
                })
              }
            >
              Delete
            </Btn>
          </>
        }
      />
    </>
  );
}

export default function Support() {
  const url = useUrlState();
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
          <h1>Support queries</h1>
          <p>{c ? `${c.open ?? 0} open · ${c.solved ?? 0} solved` : "Loading the inbox…"}</p>
        </div>
        <div className="actions">
          <ExportMenu path="admin/export/queries/" params={{ q, status }} noun="support queries" personal dateRange />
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
                <SearchBox value={q} onChange={(v) => url.set({ q: v, open: null })} placeholder="Search name or message" label="Search queries" />
                <div className="seg" role="group" aria-label="Filter by status">
                  {[
                    ["", "All"],
                    ["US", "Open"],
                    ["S", "Solved"],
                  ].map(([k, label]) => (
                    <button key={k} type="button" className={status === k ? "on" : ""} aria-pressed={status === k} onClick={() => url.set({ status: k || null, open: null })}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {!data ? (
                <SkeletonRows rows={5} cols={1} />
              ) : data.results.length === 0 ? (
                q || status ? (
                  <EmptyState art="search" title="Nothing matches" text="Try other words, or show all queries." action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, status: null })}>Show all</button>} />
                ) : (
                  <EmptyState art="support" title="Inbox zero" text="No one has written in yet. Messages from the contact page land here." />
                )
              ) : (
                <>
                  <div className="adm-inbox-items" role="list" aria-label="Queries">
                    {data.results.map((it) => (
                      <button key={it.id} type="button" role="listitem" className={`adm-qitem${openId === it.id ? " on" : ""}`} aria-current={openId === it.id || undefined} onClick={() => select(it.id)}>
                        <Avatar name={it.name || "Visitor"} />
                        <span className="adm-mi">
                          <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <b>{it.name || "Visitor"}</b>
                            <span className={`chip ${it.status === "US" ? "chip-info" : "chip-ok"}`}>{it.status === "US" ? "Open" : "Solved"}</span>
                          </span>
                          <p>{it.message}</p>
                        </span>
                      </button>
                    ))}
                  </div>
                  <Pager page={data.page} pages={data.pages} count={data.count} noun="queries" onPage={(p) => url.set({ page: p, open: null })} />
                </>
              )}
            </div>
            {/* With nothing in the list, "Pick a query" beside "Inbox zero" said two things and squeezed the list; the list now fills the card. */}
            {!inboxSolo && (
              <section className="adm-qdetail" aria-label="Selected query">
                {openId && !phone ? <Thread id={openId} onChanged={changed} onDeleted={() => (url.set({ open: null }, { resetPage: false }), changed())} /> : <EmptyState art="letter" title="Pick a query" text="Choose a message on the left to read it and reply." />}
              </section>
            )}
          </div>
        )}
      </div>
      {phone && (
        <Modal open={!!openId} onClose={() => url.set({ open: null }, { resetPage: false })} title="Support query" size="lg">
          {openId && <Thread id={openId} onChanged={changed} onDeleted={() => (url.set({ open: null }, { resetPage: false }), changed())} />}
        </Modal>
      )}
    </>
  );
}
