"use client";
import { forwardRef, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/public/Icon";
import type { AdminError } from "@/lib/console/api";
import { initials } from "@/lib/console/hooks";
import { useFmt, useT } from "@/lib/i18n/client";
import EmptyArt, { type ArtKind } from "./EmptyArt";

// ---------- dialog ----------
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog. Traps focus, closes on Escape and on the backdrop, locks page scroll and gives focus back
 * when it closes. On phones the same markup becomes a bottom sheet (CSS).
 */
export function Modal({
  open,
  onClose,
  title,
  desc,
  children,
  footer,
  size = "",
  alert = false,
  busy = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  desc?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "" | "sm" | "lg";
  alert?: boolean;
  busy?: boolean;
}) {
  const tr = useT();
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const busyRef = useRef(busy);
  busyRef.current = busy;

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const t = setTimeout(() => {
      const el = box.current;
      if (!el) return;
      const first = el.querySelector<HTMLElement>("[data-autofocus]") || el.querySelector<HTMLElement>(".modal-b " + FOCUSABLE) || el.querySelector<HTMLElement>(FOCUSABLE);
      (first || el).focus();
    }, 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busyRef.current) {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === "Tab" && box.current) {
        const items = Array.from(box.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey, true);
      html.style.overflow = prev;
      before?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="overlay adm-overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div ref={box} className={`modal adm-modal ${size}`} role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={`${id}-t`} tabIndex={-1}>
        <span className="adm-grab" aria-hidden="true" />
        <div className="modal-h">
          <div>
            <h2 id={`${id}-t`}>{title}</h2>
            {desc && <p>{desc}</p>}
          </div>
          <button type="button" className="iconbtn" aria-label={tr("Close dialog")} onClick={onClose} disabled={busy}>
            <Icon name="x" size={18} />
          </button>
        </div>
        {children && <div className="modal-b">{children}</div>}
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>
  );
}

/** Side panel for record details. Phones get it full screen. */
export function Drawer({ open, onClose, label, children, footer }: { open: boolean; onClose: () => void; label: string; children: ReactNode; footer?: ReactNode }) {
  const tr = useT();
  const box = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const t = setTimeout(() => box.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector(".adm-modal")) closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
      before?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="drawer-wrap adm-drawer-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside ref={box} className="drawer adm-drawer" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <button type="button" className="iconbtn adm-drawer-x" aria-label={tr("Close")} onClick={onClose}>
          <Icon name="x" size={18} />
        </button>
        <div className="adm-drawer-b">{children}</div>
        {footer && <div className="modal-f adm-drawer-f">{footer}</div>}
      </aside>
    </div>
  );
}

// ---------- form fields ----------
type FieldProps = { label: string; error?: string; hint?: ReactNode; required?: boolean; full?: boolean; children: (id: string, describedBy?: string) => ReactNode };

export function Field({ label, error, hint, required, full, children }: FieldProps) {
  const id = useId();
  const tr = useT(); // messages are English keys or already-translated server text; both read right
  const hintText = typeof hint === "string" ? tr(hint) : hint;
  const desc = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  return (
    <div className={`field${full ? " full" : ""}`}>
      <label className="label" htmlFor={id}>
        {label}
        {required && <em aria-hidden="true">*</em>}
      </label>
      {children(id, desc)}
      {error ? (
        <span className="err" id={`${id}-e`} role="alert">
          <Icon name="alert" size={14} />
          {tr(error)}
        </span>
      ) : hint ? (
        <span className="hint" id={`${id}-h`}>
          {hintText}
        </span>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ invalid, className = "", ...p }, ref) {
  return <input ref={ref} className={`input${invalid ? " is-invalid" : ""} ${className}`} aria-invalid={invalid || undefined} {...p} />;
});

// ---------- small display pieces ----------
const ROLE_TONE: Record<string, string> = { Farmer: "tone-herd", "Shop Owner": "tone-land", Customer: "tone-health", Admin: "tone-ins" };
export const roleLabel = (r: string) => (r === "Shop Owner" ? "Shop owner" : r);

export function Avatar({ name, src, size = "sm", tone }: { name: string; src?: string | null; size?: "sm" | "" | "lg"; tone?: string }) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`avatar ${size} adm-avatar-img`} src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />;
  return (
    <span className={`avatar ${size} ${tone || ""}`} style={tone ? { background: "var(--t-bg)", color: "var(--t)" } : undefined} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function RoleChip({ role }: { role: string }) {
  const tr = useT();
  return (
    <span className={`chip plain ${ROLE_TONE[role] || "tone-neutral"}`} style={{ background: "var(--t-bg)", color: "var(--t)" }}>
      {tr(roleLabel(role))}
    </span>
  );
}
export const roleTone = (r: string) => ROLE_TONE[r] || "tone-neutral";

export function Spinner() {
  return <span className="spin" aria-hidden="true" />;
}

export function Btn({ busy, children, className = "btn-primary", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button type="button" className={`btn ${className}${busy ? " is-loading" : ""}`} disabled={busy || p.disabled} aria-busy={busy || undefined} {...p}>
      {busy && <Spinner />}
      {children}
    </button>
  );
}

// ---------- states ----------
export function EmptyState({ art, title, text, action }: { art: ArtKind; title: string; text: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty adm-empty">
      <EmptyArt kind={art} />
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: AdminError; onRetry: () => void }) {
  const offline = error.status === 0;
  const tr = useT();
  return (
    <div className="empty adm-empty" role="alert">
      <EmptyArt kind={offline ? "offline" : "error"} />
      <h3>{offline ? tr("Can't reach the server") : tr("This didn't load")}</h3>
      <p>{tr(error.message)}</p>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        <Icon name="refresh" size={16} />
        {tr("Try again")}
      </button>
    </div>
  );
}

export function SkeletonRows({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  const tr = useT();
  return (
    <div className="adm-skel" role="status" aria-label={tr("Loading")}>
      {Array.from({ length: rows }).map((_, r) => (
        <div className="adm-skel-row" key={r}>
          <span className="sk adm-skel-av" />
          {Array.from({ length: cols }).map((__, c) => (
            <span key={c} className="sk" style={{ width: `${[38, 18, 22, 14, 12, 16][c % 6]}%` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------- table ----------
export type Col<T> = { key: string; head: string; cell: (row: T) => ReactNode; className?: string; width?: string };

/**
 * One data set, two layouts: a table on tablet and desktop, and a list of rows on phones
 * (the phone row shows `title`, `sub` and `trail`). Rows are opened with a real button for keyboard users.
 */
export function DataTable<T extends { id: number | string }>({
  rows,
  cols,
  onOpen,
  title,
  sub,
  trail,
  lead,
  label,
}: {
  rows: T[];
  cols: Col<T>[];
  onOpen?: (row: T) => void;
  title: (row: T) => ReactNode;
  sub?: (row: T) => ReactNode;
  trail?: (row: T) => ReactNode;
  lead?: (row: T) => ReactNode;
  label: string;
}) {
  const tr = useT();
  return (
    <>
      <div className="tblwrap adm-tbl">
        <table className="tbl">
          <caption className="sr">{label}</caption>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.key} scope="col" className={c.className} style={c.width ? { width: c.width } : undefined}>
                  {c.head || <span className="sr">{tr("Actions")}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {cols.map((c) => (
                  <td key={c.key} className={c.className}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="adm-list" aria-label={label}>
        {rows.map((r) => (
          <li key={r.id} className="lrow">
            {lead?.(r)}
            {onOpen ? (
              <button type="button" className="adm-list-main" onClick={() => onOpen(r)}>
                <b>{title(r)}</b>
                {sub && <span className="cellsub">{sub(r)}</span>}
              </button>
            ) : (
              <div className="adm-list-main">
                <b>{title(r)}</b>
                {sub && <span className="cellsub">{sub(r)}</span>}
              </div>
            )}
            {trail && <div className="adm-list-trail">{trail(r)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Opens a record from a table cell: looks like the name, works like a button. */
export function CellButton({ onClick, children, label }: { onClick: () => void; children: ReactNode; label: string }) {
  return (
    <button type="button" className="adm-cellbtn" onClick={onClick} aria-label={label}>
      {children}
    </button>
  );
}

export function Pager({ page, pages, count, noun, onPage }: { page: number; pages: number; count: number; noun: string; onPage: (p: number) => void }) {
  if (count === 0) return null;
  const size = 20;
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, count);
  const nums: number[] = [];
  const lo = Math.max(1, Math.min(page - 2, pages - 4));
  for (let i = lo; i <= Math.min(pages, lo + 4); i++) nums.push(i);
  return <PagerNav {...{ page, pages, count, noun, onPage, from, to, nums }} />;
}

function PagerNav({ page, pages, count, noun, onPage, from, to, nums }: { page: number; pages: number; count: number; noun: string; onPage: (p: number) => void; from: number; to: number; nums: number[] }) {
  const tr = useT();
  const f = useFmt();
  const what = tr(noun);
  return (
    <nav className="pager" aria-label={tr("{noun} pages", { noun: what })}>
      <span>
        {/* {from.toLocaleString("en-US")} to {to.toLocaleString("en-US")} of {count.toLocaleString("en-US")} {noun} */}
        {tr("{from} to {to} of {count} {noun}", { from: f.num(from), to: f.num(to), count: f.num(count), noun: what })}
      </span>
      {pages > 1 && (
        <div className="pg">
          <button type="button" aria-label={tr("Previous page")} disabled={page <= 1} onClick={() => onPage(page - 1)}>
            ‹
          </button>
          {nums.map((n) => (
            <button type="button" key={n} className={n === page ? "on" : ""} aria-label={tr("Page {n}", { n })} aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)}>
              {n}
            </button>
          ))}
          <button type="button" aria-label={tr("Next page")} disabled={page >= pages} onClick={() => onPage(page + 1)}>
            ›
          </button>
        </div>
      )}
    </nav>
  );
}

/** Search box for a toolbar. Keeps its own text and reports it after a pause. */
export function SearchBox({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined); // React 19: useRef needs an initial value
  useEffect(() => {
    if (ref.current && document.activeElement !== ref.current) ref.current.value = value;
  }, [value]);
  return (
    <label className="search adm-search">
      <span className="sr">{label}</span>
      <Icon name="search" size={16} />
      <input
        ref={ref}
        type="search"
        defaultValue={value}
        placeholder={placeholder}
        maxLength={100}
        onChange={(e) => {
          const v = e.target.value;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onChange(v.trim()), 300);
        }}
      />
    </label>
  );
}

/** Image picker with preview. Only JPG, PNG or WebP up to 5 MB (the server checks again). */
export function ImagePick({ value, current, onChange, label, error }: { value: File | null; current?: string | null; onChange: (f: File | null, err?: string) => void; label: string; error?: string }) {
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!value) return setPreview(null);
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);
  const src = value ? preview : current;
  const tr = useT();
  return (
    <div className="field full">
      <span className="label" id={`${id}-l`}>
        {label}
      </span>
      <div className="adm-pick">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="adm-pick-img" />
        ) : (
          <span className="adm-pick-img adm-pick-none" aria-hidden="true">
            <Icon name="image" size={22} />
          </span>
        )}
        <div className="adm-pick-txt">
          <label className="btn btn-secondary btn-sm" htmlFor={id}>
            <Icon name="upload" size={15} />
            {src ? tr("Replace image") : tr("Choose image")}
          </label>
          <input
            id={id}
            className="sr"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-labelledby={`${id}-l`}
            onChange={(e) => {
              const f = e.target.files?.[0] || null;
              e.target.value = "";
              if (!f) return;
              if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return onChange(null, tr("Use a JPG, PNG or WebP image."));
              if (f.size > 5 * 1024 * 1024) return onChange(null, tr("Use an image under 5 MB."));
              onChange(f);
            }}
          />
          <span className="hint">{tr("JPG, PNG or WebP, up to 5 MB")}</span>
          {error && (
            <span className="err" role="alert">
              <Icon name="alert" size={14} />
              {tr(error)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
