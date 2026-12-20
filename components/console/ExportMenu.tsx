"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, download } from "@/lib/console/api";
import { qs } from "@/lib/console/hooks";
import { tk } from "@/lib/i18n";
import { useT } from "@/lib/i18n/client";

export type ExportFormat = "csv" | "xlsx" | "pdf";

const FORMATS: { id: ExportFormat; label: string; hint: string }[] = [
  { id: "xlsx", label: "Excel", hint: tk("Sortable sheet with filters") },
  { id: "pdf", label: "PDF", hint: tk("Branded report to print or share") },
  { id: "csv", label: "CSV", hint: tk("Plain data for any tool") },
];

type Props = {
  /** API path relative to /api/v1, e.g. "admin/export/farms/" or "admin/farms/12/report/". */
  path: string;
  /** Current screen filters, sent so the file matches what is on screen. */
  params?: Record<string, string | undefined>;
  /** What is being exported, for the button's accessible name and the toast, e.g. "farms". */
  noun: string;
  /** Shows a From/To date range inside the menu. */
  dateRange?: boolean;
  /** The file holds personal data: the toast reminds to store it safely. */
  personal?: boolean;
  /** Visible button text; defaults to "Export". */
  label?: string;
  className?: string;
  /** Open upwards (for a button at the bottom of a drawer). */
  up?: boolean;
};

/**
 * One export control for every list: CSV, Excel or PDF of the current view.
 * The server builds the file and checks permissions; this only asks for it through the proxy.
 */
export function ExportMenu({ path, params = {}, noun, dateRange, personal, label: labelIn, className = "btn-secondary btn-sm", up }: Props) {
  const tr = useT();
  const label = labelIn ?? tr("Export");
  const what = tr(noun);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const badRange = !!(from && to && from > to);
  // Lists and tables sit in cards with overflow hidden, so the menu is fixed to the screen, placed under the button.
  const [pos, setPos] = useState<React.CSSProperties | undefined>(undefined);

  const close = useCallback((focus = true) => {
    setOpen(false);
    if (focus) btn.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && close(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    // Closing on scroll or resize keeps the fixed menu from drifting away from its button.
    // A scroll still settling from the click (or from focusing the menu) must not close it straight away.
    const opened = Date.now();
    const away = (e: Event) => {
      if (Date.now() - opened < 400) return;
      if (box.current && e.target instanceof Node && box.current.contains(e.target)) return;
      close(false);
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    window.addEventListener("resize", away);
    window.addEventListener("scroll", away, true);
    items.current[0]?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", away);
      window.removeEventListener("scroll", away, true);
    };
  }, [open, close]);

  const toggle = () => {
    if (open) return setOpen(false);
    const r = btn.current?.getBoundingClientRect();
    if (r && !up && window.innerWidth > 640) {
      const room = window.innerHeight - r.bottom;
      // setPos(room < 300 && r.top > room ? { position: "fixed", bottom: window.innerHeight - r.top + 6, top: "auto", right: Math.max(12, window.innerWidth - r.right) } : { position: "fixed", top: r.bottom + 6, right: Math.max(12, window.innerWidth - r.right) });
      // The menu lines up with the button's end edge: the right edge in English, the left edge in Urdu.
      const rtl = btn.current ? getComputedStyle(btn.current).direction === "rtl" : false;
      const side: React.CSSProperties = rtl ? { left: Math.max(12, r.left), right: "auto" } : { right: Math.max(12, window.innerWidth - r.right) };
      setPos(room < 300 && r.top > room ? { position: "fixed", bottom: window.innerHeight - r.top + 6, top: "auto", ...side } : { position: "fixed", top: r.bottom + 6, ...side });
    } else setPos(undefined);
    setOpen(true);
  };

  const run = async (fmt: ExportFormat) => {
    if (busy || badRange) return;
    setBusy(fmt);
    close();
    try {
      const q = { ...params, format: fmt, ...(dateRange ? { from: from || undefined, to: to || undefined } : {}) };
      const name = path.replace(/^admin\/(export\/)?|\/$/g, "").replace(/\//g, "-") || "export";
      await download(qs(path, q), `cowsync-${name}.${fmt}`);
      toast.success(tr("{format} file ready", { format: FORMATS.find((f) => f.id === fmt)?.label ?? "" }), {
        description: personal ? tr("It has personal data. Store it safely and delete it when done.") : tr("The download is recorded in the activity log."),
      });
    } catch (e) {
      toast.error(tr((e as AdminError).message || "The export failed. Please try again."));
    } finally {
      setBusy(null);
    }
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    const list = items.current.filter(Boolean) as HTMLButtonElement[];
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = list.length;
      list[(i + (e.key === "ArrowDown" ? 1 : n - 1) + n) % n]?.focus();
    }
  };

  return (
    <div className="adm-popwrap adm-xwrap" ref={box}>
      <button
        ref={btn}
        type="button"
        className={`btn ${className}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={busy ? tr("Preparing {noun} export", { noun: what }) : `${label} ${what}`}
        disabled={!!busy}
        aria-busy={!!busy}
        onClick={toggle}
      >
        <Icon name="download" size={15} />
        {busy ? tr("Preparing…") : label}
        {!busy && <Icon name="down" size={14} />}
      </button>
      {open && (
        <div className={`pop adm-xpop${up ? " is-up" : ""}`} style={pos} id={menuId} role="menu" aria-label={tr("Export {noun}", { noun: what })} onKeyDown={onMenuKey}
          onBlur={(e) => {
            // Tabbing out of the menu closes it; moving between the dates and the formats does not.
            if (!box.current?.contains(e.relatedTarget as Node)) close(false);
          }}
        >
          {dateRange && (
            <div className="adm-xrange" role="group" aria-label={tr("Date range (optional)")}>
              <label>
                <span>{tr("From")}</span>
                <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
              </label>
              <label>
                <span>{tr("To")}</span>
                <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
              </label>
              {badRange && <p className="adm-xerr" role="alert">{tr("The start date is after the end date.")}</p>}
            </div>
          )}
          {FORMATS.map((f, i) => (
            <button
              key={f.id}
              ref={(el) => {
                items.current[i] = el;
              }}
              type="button"
              role="menuitem"
              className="menu-item adm-xitem"
              disabled={badRange}
              onClick={() => void run(f.id)}
            >
              <span className={`adm-xfmt fmt-${f.id}`} aria-hidden="true">{f.id === "xlsx" ? "XLS" : f.id.toUpperCase()}</span>
              <span>
                <b>{f.label}</b>
                <small>{tr(f.hint)}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
