"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type Blog, type Page } from "@/lib/admin/api";
import { fmtDate, qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { Btn, DataTable, EmptyState, ErrorState, Field, ImagePick, Input, Modal, Pager, SearchBox, SkeletonRows } from "../ui";

type List = Page<Blog> & { counts: { all: number; live: number; hidden: number } };
const chip = (b: Blog) => <span className={`chip ${b.is_active ? "chip-ok" : ""}`}>{b.is_active ? "Live" : "Hidden"}</span>;
const thumb = (b: Blog) =>
  b.cover_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="adm-thumb" src={b.cover_url} alt="" loading="lazy" referrerPolicy="no-referrer" />
  ) : (
    <span className="adm-thumb none tone-brand" aria-hidden="true">
      <Icon name="pen" size={18} />
    </span>
  );

export function BlogList() {
  const url = useUrlState();
  const router = useRouter();
  const status = ["live", "hidden"].includes(url.get("status")) ? url.get("status") : "";
  const q = url.get("q");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const { data, error, loading, reload } = useApi<List>(qs("admin/blogs/", { status, q, page }));
  const [del, setDel] = useState<Blog | null>(null);
  const toggle = useAction();
  const remove = useAction();

  const flip = (b: Blog) =>
    toggle.run(async () => {
      try {
        await api(`admin/blogs/${b.id}/`, { method: "PATCH", body: { is_active: !b.is_active } });
        toast.success(b.is_active ? "Post hidden from the site" : "Post is live", { description: b.title });
        reload();
      } catch (e) {
        toast.error((e as AdminError).message);
      }
    });

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Blog</h1>
          <p>Articles for the public site and the app</p>
        </div>
        <div className="actions">
          <Link className="btn btn-primary" href="/admin/blog/new">
            <Icon name="plus" size={16} />
            New post
          </Link>
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="tabs" role="tablist" aria-label="Filter posts">
          {[
            ["", "All posts", data?.counts.all],
            ["live", "Live", data?.counts.live],
            ["hidden", "Hidden", data?.counts.hidden],
          ].map(([k, label, n]) => (
            <button key={k as string} type="button" role="tab" aria-selected={status === k} className={`tab${status === k ? " is-active" : ""}`} onClick={() => url.set({ status: (k as string) || null })}>
              {label}
              {n !== undefined && <span className="n">{n as number}</span>}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder="Search title or summary" label="Search posts" />
        </div>
        {error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          q || status ? (
            <EmptyState art="search" title="No matching posts" text="Try other words, or look in all posts." action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, status: null })}>Show all posts</button>} />
          ) : (
            <EmptyState art="blog" title="No posts yet" text="Write the first article: farm tips, product news or health advice." action={<Link className="btn btn-secondary" href="/admin/blog/new"><Icon name="pen" size={16} />Write a post</Link>} />
          )
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
            <DataTable
              label="Blog posts"
              rows={data.results}
              onOpen={(b) => router.push(`/admin/blog/${b.id}`)}
              lead={thumb}
              title={(b) => b.title}
              sub={(b) => [b.date ? fmtDate(b.date) : null, b.sections_count == null ? null : `${b.sections_count} ${b.sections_count === 1 ? "section" : "sections"}`].filter(Boolean).join(" · ")}
              trail={chip}
              cols={[
                {
                  key: "post",
                  head: "Post",
                  cell: (b) => (
                    <Link href={`/admin/blog/${b.id}`} className="cellflex" style={{ textDecoration: "none", color: "inherit" }}>
                      {thumb(b)}
                      <span style={{ minWidth: 0 }}>
                        <b>{b.title}</b>
                        <span className="cellsub clip" style={{ display: "-webkit-box" }}>
                          {b.description}
                        </span>
                      </span>
                    </Link>
                  ),
                },
                { key: "date", head: "Date", className: "nowrap", cell: (b) => fmtDate(b.date) },
                { key: "sec", head: "Sections", className: "r num", cell: (b) => b.sections_count },
                { key: "st", head: "Status", cell: chip },
                {
                  key: "act",
                  head: "",
                  className: "r",
                  cell: (b) => (
                    <div className="adm-row-actions">
                      <button type="button" className="btn btn-ghost btn-sm" disabled={toggle.busy} onClick={() => flip(b)}>
                        <Icon name={b.is_active ? "eyeoff" : "eye"} size={15} />
                        {b.is_active ? "Hide" : "Publish"}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--bad)" }} aria-label={`Delete ${b.title}`} onClick={() => setDel(b)}>
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
            <Pager page={data.page} pages={data.pages} count={data.count} noun="posts" onPage={(p) => url.set({ page: p })} />
          </div>
        )}
      </div>
      <Modal
        open={!!del}
        alert
        size="sm"
        busy={remove.busy}
        onClose={() => setDel(null)}
        title={del ? `Delete “${del.title}”?` : "Delete post"}
        desc="The post and its sections are removed from the site and the app. To keep it but take it offline, use Hide instead."
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDel(null)} disabled={remove.busy}>
              Cancel
            </button>
            <Btn
              className="btn-danger"
              busy={remove.busy}
              onClick={() =>
                remove.run(async () => {
                  if (!del) return;
                  try {
                    await api(`admin/blogs/${del.id}/`, { method: "DELETE" });
                    toast.success("Post deleted", { description: del.title });
                    setDel(null);
                    reload();
                  } catch (e) {
                    toast.error((e as AdminError).message);
                  }
                })
              }
            >
              Delete post
            </Btn>
          </>
        }
      />
    </>
  );
}

type Sec = { key: number; heading: string; content: string };
let seq = 1;

export function BlogEditor({ id }: { id: number | null }) {
  const router = useRouter();
  const { data, error, reload } = useApi<Blog>(id ? `admin/blogs/${id}/` : null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [live, setLive] = useState(true);
  const [secs, setSecs] = useState<Sec[]>([{ key: seq++, heading: "", content: "" }]);
  const [cover, setCover] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState("");
  const [dirty, setDirty] = useState(false);
  const loaded = useRef(false);
  const { busy, run } = useAction();

  useEffect(() => {
    if (!data || loaded.current) return;
    loaded.current = true;
    setTitle(data.title);
    setDesc(data.description);
    setDate((data.date || "").slice(0, 10) || new Date().toISOString().slice(0, 10));
    setLive(data.is_active);
    setSecs((data.sections || []).length ? data.sections!.map((s) => ({ key: seq++, ...s })) : [{ key: seq++, heading: "", content: "" }]);
  }, [data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const touch = () => setDirty(true);
  const setSec = (k: number, patch: Partial<Sec>) => (setSecs(secs.map((s) => (s.key === k ? { ...s, ...patch } : s))), touch());
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= secs.length) return;
    const next = [...secs];
    [next[i], next[j]] = [next[j], next[i]];
    setSecs(next);
    touch();
  };

  const save = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!title.trim()) e.title = "Add a title.";
      if (!desc.trim()) e.description = "Add a short summary.";
      const filled = secs.filter((s) => s.heading.trim() || s.content.trim());
      if (filled.some((s) => !s.heading.trim() || !s.content.trim())) e.sections = "Each section needs a heading and some text. Remove the empty ones.";
      setErrs(e);
      setTop("");
      if (Object.keys(e).length) return;
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", desc.trim());
      fd.append("date", date);
      fd.append("is_active", live ? "true" : "false");
      fd.append("sections", JSON.stringify(filled.map((s) => ({ heading: s.heading.trim(), content: s.content.trim() }))));
      if (cover) fd.append("cover", cover);
      try {
        const saved = await api<Blog>(id ? `admin/blogs/${id}/` : "admin/blogs/", { method: id ? "PATCH" : "POST", form: fd });
        setDirty(false);
        toast.success(id ? "Post saved" : live ? "Post published" : "Post saved as hidden", { description: saved.title });
        if (!id) router.replace(`/admin/blog/${saved.id}`);
        else {
          setCover(null);
          loaded.current = false;
          reload();
        }
      } catch (x) {
        const a = x as AdminError;
        setErrs(a.fields);
        setTop(Object.keys(a.fields).length ? "" : a.message);
      }
    });

  if (id && error && !data)
    return (
      <div className="card">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  if (id && !data) return <div className="card"><SkeletonRows rows={6} cols={2} /></div>;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{id ? "Edit post" : "New post"}</h1>
          <p>{id ? `Last dated ${fmtDate(data?.date)}` : "It appears on the public blog and in the app when it is live."}</p>
        </div>
        <div className="actions">
          <Link className="btn btn-secondary" href="/admin/blog">
            <Icon name="left" size={16} />
            All posts
          </Link>
        </div>
      </div>
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{top}</p>
          </div>
        </div>
      )}
      <div className="adm-editor">
        <div className="card card-b" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Title" required error={errs.title}>
            {(fid, d) => <Input id={fid} aria-describedby={d} invalid={!!errs.title} maxLength={255} value={title} onChange={(e) => (setTitle(e.target.value), touch())} placeholder="e.g. Five signs of heat stress in summer" />}
          </Field>
          <Field label="Short summary" required error={errs.description} hint="Shown on the blog list and in search results.">
            {(fid, d) => <textarea id={fid} aria-describedby={d} className="textarea" maxLength={5000} value={desc} onChange={(e) => (setDesc(e.target.value), touch())} />}
          </Field>
          <div className="form-grid">
            <ImagePick label="Cover image" value={cover} current={data?.cover_url} error={errs.cover} onChange={(f, err) => (setCover(f), setErrs({ ...errs, cover: err || "" }), touch())} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h3>Sections</h3>
            {errs.sections && (
              <span className="err" role="alert">
                <Icon name="alert" size={14} />
                {errs.sections}
              </span>
            )}
            {secs.map((s, i) => (
              <div key={s.key} className="adm-secbox">
                <div className="adm-secbox-h">
                  <b>Section {i + 1}</b>
                  <div className="adm-row-actions">
                    <button type="button" className="iconbtn adm-reveal" aria-label={`Move section ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                      <Icon name="down" size={15} style={{ transform: "rotate(180deg)" }} />
                    </button>
                    <button type="button" className="iconbtn adm-reveal" aria-label={`Move section ${i + 1} down`} disabled={i === secs.length - 1} onClick={() => move(i, 1)}>
                      <Icon name="down" size={15} />
                    </button>
                    <button type="button" className="iconbtn adm-reveal" aria-label={`Remove section ${i + 1}`} disabled={secs.length === 1} onClick={() => (setSecs(secs.filter((x) => x.key !== s.key)), touch())}>
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </div>
                <Input aria-label={`Section ${i + 1} heading`} maxLength={255} placeholder="Section heading" value={s.heading} onChange={(e) => setSec(s.key, { heading: e.target.value })} />
                <textarea aria-label={`Section ${i + 1} text`} className="textarea" maxLength={20000} placeholder="Write the section…" value={s.content} onChange={(e) => setSec(s.key, { content: e.target.value })} />
              </div>
            ))}
            <button type="button" className="btn btn-secondary" style={{ alignSelf: "flex-start" }} disabled={secs.length >= 30} onClick={() => (setSecs([...secs, { key: seq++, heading: "", content: "" }]), touch())}>
              <Icon name="plus" size={16} />
              Add section
            </button>
          </div>
        </div>
        <div className="card card-b adm-sticky" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h3>Publish</h3>
          <Field label="Date" error={errs.date}>
            {(fid, d) => <Input id={fid} aria-describedby={d} type="date" value={date} onChange={(e) => (setDate(e.target.value), touch())} />}
          </Field>
          <div className="adm-check-row" style={{ padding: 0, border: 0, alignItems: "center" }}>
            <button type="button" role="switch" aria-checked={live} aria-label="Visible on the site" className={`switch${live ? " on" : ""}`} onClick={() => (setLive(!live), touch())} />
            <div>
              <b>{live ? "Live" : "Hidden"}</b>
              <p className="small muted">{live ? "Readers can see it." : "Only admins can see it."}</p>
            </div>
          </div>
          <Btn busy={busy} onClick={save} className="btn-primary btn-block">
            <Icon name="check" size={16} />
            {id ? "Save changes" : live ? "Publish post" : "Save hidden"}
          </Btn>
          {dirty && <span className="small muted">You have unsaved changes.</span>}
        </div>
      </div>
    </>
  );
}
