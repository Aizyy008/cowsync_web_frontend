"use client";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type Page } from "@/lib/admin/api";
import { qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { tk } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import type { ArtKind } from "./EmptyArt";
import { ExportMenu } from "./ExportMenu";
import PinPicker from "./PinPicker";
import { Btn, type Col, DataTable, Drawer, EmptyState, ErrorState, Field, ImagePick, Input, Modal, Pager, SearchBox, SkeletonRows } from "./ui";

export type FormField = {
  name: string;
  label: string;
  kind: "text" | "textarea" | "number" | "select" | "email" | "tel" | "pin";
  /** For a "pin": the field whose text is used to find it on the map (an address). */
  addressFrom?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  full?: boolean;
  createOnly?: boolean;
  max?: number;
};

/** Every text in a config arrives already in the reader's language (the pages build their config with tr). */
export type ResourceConfig<T extends { id: number }> = {
  path: string; // e.g. "admin/farms/"
  noun: string; // "farm"
  plural: string; // "farms"
  title: string;
  subtitle: (count: number | null) => string;
  addLabel: string;
  addTitle: string;
  addDesc: string;
  editTitle: (row: T) => string;
  art: ArtKind;
  emptyTitle: string;
  emptyText: string;
  searchPlaceholder: string;
  filters?: { key: string; label: string; options: { value: string; label: string }[] }[];
  sorts?: { value: string; label: string }[];
  cols: (open: (r: T) => void, edit: (r: T) => void) => Col<T>[];
  list: { title: (r: T) => ReactNode; sub?: (r: T) => ReactNode; trail?: (r: T) => ReactNode; lead?: (r: T) => ReactNode };
  details: (r: T) => ReactNode;
  detailTitle: (r: T) => string;
  fields: FormField[];
  toForm: (r: T) => Record<string, string>;
  image?: { field: string; label: string; current: (r: T) => string | null };
  exportName?: string;
  /** Offer a From/To range in the export menu (the dataset has a date). */
  exportDates?: boolean;
  /** Extra actions in the detail drawer footer, e.g. the farm report. */
  detailActions?: (r: T) => ReactNode;
  canEdit?: boolean;
  /** Text for the delete dialog; the impact numbers come from the server. */
  deleteText: (r: T & { impact?: Record<string, number> }) => string;
  beforeForm?: ReactNode;
};

function FormDialog<T extends { id: number }>({ cfg, editing, open, onClose, onSaved }: { cfg: ResourceConfig<T>; editing: T | null; open: boolean; onClose: () => void; onSaved: (r: T) => void }) {
  const tr = useT();
  const lang = useLang();
  const blank = Object.fromEntries(cfg.fields.map((f) => [f.name, ""]));
  const [v, setV] = useState<Record<string, string>>(blank);
  const [img, setImg] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (!open) return;
    setV(editing ? { ...blank, ...cfg.toForm(editing) } : blank);
    setImg(null);
    setErrs({});
    setTop("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);
  const fields = cfg.fields.filter((f) => !(editing && f.createOnly));
  const submit = () =>
    run(async () => {
      const e: Record<string, string> = {};
      for (const f of fields) {
        const val = (v[f.name] || "").trim();
        // if (f.required && !val) e[f.name] = `Enter ${f.label.toLowerCase()}.`;
        if (f.required && !val) e[f.name] = tr("Enter {what}.", { what: lang === "en" ? f.label.toLowerCase() : f.label });
        else if (f.kind === "number" && val && !/^\d+(\.\d{1,2})?$/.test(val)) e[f.name] = tk("Enter a number, like 1500.");
        else if (f.kind === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) e[f.name] = tk("Enter a valid email address.");
        else if (f.kind === "pin" && val && !/^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(val)) e[f.name] = tk("Tap the map, or type latitude, longitude.");
      }
      setErrs(e);
      if (Object.keys(e).length) return;
      const payload: Record<string, string> = {};
      fields.forEach((f) => {
        const val = (v[f.name] || "").trim();
        if (editing && val === (cfg.toForm(editing)[f.name] || "").trim()) return; // only send what changed
        if (f.kind === "pin") {
          // One map field, two numbers on the server; empty clears both.
          const [lat = "", lng = ""] = val ? val.split(",").map((x) => x.trim()) : [];
          payload.latitude = lat;
          payload.longitude = lng;
          return;
        }
        payload[f.name] = val;
      });
      if (editing && !Object.keys(payload).length && !img) {
        toast(tr("Nothing changed"));
        return onClose();
      }
      let body: unknown;
      let form: FormData | undefined;
      if (img && cfg.image) {
        form = new FormData();
        Object.entries(payload).forEach(([k, val]) => form!.append(k, val));
        form.append(cfg.image.field, img);
      } else body = payload;
      try {
        const saved = await api<T>(editing ? `${cfg.path}${editing.id}/` : cfg.path, { method: editing ? "PATCH" : "POST", body, form });
        // toast.success(editing ? "Changes saved" : `${cfg.noun[0].toUpperCase()}${cfg.noun.slice(1)} added`, { description: "Recorded in the audit log." });
        toast.success(editing ? tr("Changes saved") : lang === "en" ? `${cfg.noun[0].toUpperCase()}${cfg.noun.slice(1)} added` : tr("{noun} added", { noun: cfg.noun }), { description: tr("Recorded in the audit log.") });
        onSaved(saved);
      } catch (x) {
        const a = x as AdminError;
        setErrs(a.fields);
        setTop(Object.keys(a.fields).length && !a.fields.image ? "" : a.message);
      }
    });
  const input = (f: FormField, id: string, d?: string) => {
    const common = { id, "aria-describedby": d, value: v[f.name] || "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => (setV({ ...v, [f.name]: e.target.value }), setErrs({ ...errs, [f.name]: "" })) };
    if (f.kind === "pin") return <PinPicker id={id} describedBy={d} value={v[f.name] || ""} address={f.addressFrom ? v[f.addressFrom] : undefined} onChange={(val) => (setV((cur) => ({ ...cur, [f.name]: val })), setErrs((cur) => ({ ...cur, [f.name]: "", latitude: "" })))} />;
    if (f.kind === "textarea") return <textarea className={`textarea${errs[f.name] ? " is-invalid" : ""}`} maxLength={f.max || 3000} placeholder={f.placeholder} {...common} />;
    if (f.kind === "select")
      return (
        <select className="select" {...common}>
          <option value="">{tr("Select…")}</option>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    return <Input invalid={!!errs[f.name]} type={f.kind === "number" ? "text" : f.kind} inputMode={f.kind === "number" ? "decimal" : undefined} maxLength={f.max || 255} placeholder={f.placeholder} autoComplete="off" {...common} />;
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={editing ? cfg.editTitle(editing) : cfg.addTitle}
      desc={editing ? undefined : cfg.addDesc}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={submit}>
            {editing ? tr("Save changes") : cfg.addLabel}
          </Btn>
        </>
      }
    >
      {!editing && cfg.beforeForm}
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{tr(top)}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        {fields.map((f) => (
          <Field key={f.name} label={f.label} required={f.required} full={f.full || f.kind === "textarea" || f.kind === "pin"} error={errs[f.name] || (f.kind === "pin" ? errs.latitude || errs.longitude : undefined)} hint={f.hint}>
            {(id, d) => input(f, id, d)}
          </Field>
        ))}
        {cfg.image && <ImagePick label={cfg.image.label} value={img} current={editing ? cfg.image.current(editing) : null} error={errs.image} onChange={(file, err) => (setImg(file), setErrs({ ...errs, image: err || "" }))} />}
      </div>
    </Modal>
  );
}

export default function ResourcePage<T extends { id: number }>({ cfg }: { cfg: ResourceConfig<T> }) {
  const url = useUrlState();
  const tr = useT();
  const q = url.get("q");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const filterVals = Object.fromEntries((cfg.filters || []).map((f) => [f.key, url.get(f.key)]));
  const sort = url.get("sort");
  const { data, error, loading, reload } = useApi<Page<T>>(qs(cfg.path, { q, page, sort, ...filterVals }));
  const openId = parseInt(url.get("open"), 10) || null;
  const detail = useApi<T & { impact?: Record<string, number> }>(openId ? `${cfg.path}${openId}/` : null);
  const [form, setForm] = useState<{ open: boolean; editing: T | null }>({ open: false, editing: null });
  const [del, setDel] = useState<(T & { impact?: Record<string, number> }) | null>(null);
  const [delErr, setDelErr] = useState("");
  // const [exporting, setExporting] = useState(false);  // the old CSV button's busy state
  const { busy, run } = useAction();
  const filtered = !!q || Object.values(filterVals).some(Boolean);

  useEffect(() => {
    if (error?.status === 404 && page > 1) url.set({ page: null });
  }, [error, page, url]);

  const open = (r: T) => url.set({ open: r.id }, { resetPage: false });
  const edit = (r: T) => setForm({ open: true, editing: r });
  const cur = detail.data && detail.data.id === openId ? detail.data : null;

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{cfg.title}</h1>
          <p>{cfg.subtitle(data ? data.count : null)}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setForm({ open: true, editing: null })}>
            <Icon name="plus" size={16} />
            {cfg.addLabel}
          </button>
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="toolbar">
          <SearchBox value={q} onChange={(val) => url.set({ q: val })} placeholder={cfg.searchPlaceholder} label={tr("Search {what}", { what: cfg.plural })} />
          {cfg.filters?.map((f) => (
            <select key={f.key} className="select" aria-label={f.label} value={filterVals[f.key]} onChange={(e) => url.set({ [f.key]: e.target.value })}>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ))}
          {cfg.sorts && (
            <select className="select" aria-label={tr("Sort")} value={sort} onChange={(e) => url.set({ sort: e.target.value })}>
              {cfg.sorts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
          {/* CSV only, and it ignored the search and filters; replaced by ExportMenu below.
          {cfg.exportName && (
            <div className="adm-tool-end">
              <Btn className="btn-secondary btn-sm" busy={exporting} onClick={async () => { ... download CSV ... }}>
                <Icon name="download" size={15} />
                Export CSV
              </Btn>
            </div>
          )} */}
          {cfg.exportName && (
            <div className="adm-tool-end">
              <ExportMenu path={`admin/export/${cfg.exportName}/`} params={{ q, sort, ...filterVals }} noun={cfg.plural} dateRange={cfg.exportDates} />
            </div>
          )}
        </div>
        {error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          filtered ? (
            <EmptyState art="search" title={tr("No matching {what}", { what: cfg.plural })} text={tr("Try other words, or clear the filters.")} action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, ...Object.fromEntries((cfg.filters || []).map((f) => [f.key, null])) })}>{tr("Clear filters")}</button>} />
          ) : (
            // The header already has the Add button; repeating it here showed two "Add farm" buttons.
            // <EmptyState art={cfg.art} title={cfg.emptyTitle} text={cfg.emptyText} action={<button type="button" className="btn btn-secondary" onClick={() => setForm({ open: true, editing: null })}><Icon name="plus" size={16} />{cfg.addLabel}</button>} />
            <EmptyState art={cfg.art} title={cfg.emptyTitle} text={cfg.emptyText} />
          )
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
            <DataTable label={cfg.title} rows={data.results} cols={cfg.cols(open, edit)} onOpen={open} title={cfg.list.title} sub={cfg.list.sub} trail={cfg.list.trail} lead={cfg.list.lead} />
            <Pager page={data.page} pages={data.pages} count={data.count} noun={cfg.plural} onPage={(p) => url.set({ page: p })} />
          </div>
        )}
      </div>

      <Drawer
        open={openId !== null}
        onClose={() => url.set({ open: null }, { resetPage: false })}
        label={cur ? cfg.detailTitle(cur) : cfg.noun}
        footer={
          cur ? (
            <>
              <button type="button" className="btn btn-ghost" style={{ color: "var(--bad)", marginInlineEnd: "auto" }} onClick={() => (setDelErr(""), setDel(cur))}>
                <Icon name="trash" size={16} />
                {tr("Remove")}
              </button>
              {cfg.detailActions?.(cur)}
              {cfg.canEdit !== false && (
                <button type="button" className="btn btn-primary" onClick={() => edit(cur)}>
                  <Icon name="pen" size={16} />
                  {tr("Edit")}
                </button>
              )}
            </>
          ) : undefined
        }
      >
        {detail.error && !cur ? <ErrorState error={detail.error} onRetry={detail.reload} /> : !cur ? <SkeletonRows rows={5} cols={2} /> : cfg.details(cur)}
      </Drawer>

      <FormDialog
        cfg={cfg}
        open={form.open}
        editing={form.editing}
        onClose={() => setForm({ open: false, editing: null })}
        onSaved={(saved) => {
          setForm({ open: false, editing: null });
          reload();
          if (openId === saved.id) detail.reload();
        }}
      />

      <Modal
        open={!!del}
        alert
        size="sm"
        busy={busy}
        onClose={() => setDel(null)}
        title={del ? tr("Remove {name}?", { name: cfg.detailTitle(del) }) : tr("Remove")}
        desc={del ? cfg.deleteText(del) : ""}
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
                    await api(`${cfg.path}${del.id}/`, { method: "DELETE" });
                    toast.success(tr("{name} was removed", { name: cfg.detailTitle(del) }), { description: tr("Recorded in the audit log.") });
                    setDel(null);
                    url.set({ open: null }, { resetPage: false });
                    reload();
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
