"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, type Page, type UserDetail, type UserRow } from "@/lib/admin/api";
// import { fmtDate, qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { tk } from "@/lib/i18n";
import { useFmt, useT } from "@/lib/i18n/client";
import { useAdmin } from "../AdminShell";
import { ExportMenu } from "../ExportMenu";
import { Avatar, Btn, CellButton, DataTable, Drawer, EmptyState, ErrorState, Field, Input, Modal, Pager, RoleChip, roleLabel, roleTone, SearchBox, SkeletonRows } from "../ui";

type List = Page<UserRow> & { counts: Record<string, number> };
const TABS: { key: string; label: string }[] = [
  { key: "all", label: tk("All") },
  { key: "farmer", label: tk("Farmers") },
  { key: "shop", label: tk("Shop owners") },
  { key: "customer", label: tk("Customers") },
  { key: "admin", label: tk("Admins") },
  { key: "blocked", label: tk("Blocked") },
];
// The reason is stored in English (the audit log is read across languages); only its label is translated.
const REASONS = [tk("Payment fraud or chargeback"), tk("Abusive behaviour"), tk("Fake or duplicate account"), tk("Requested by the user"), tk("Other")];
const EMPTY: Record<string, [string, string]> = {
  all: [tk("No users yet"), tk("People who sign up in the app or on the website appear here.")],
  farmer: [tk("No farm owners yet"), tk("Farm owners sign up on the website or in the app.")],
  shop: [tk("No shop owners yet"), tk("Shop owners join from the CowSync app.")],
  customer: [tk("No customers yet"), tk("Customers join from the CowSync app.")],
  admin: [tk("No other admins"), tk("Admin accounts are created on the server, not from this console.")],
  blocked: [tk("Nobody is blocked"), tk("Blocked accounts appear here with the reason, so you can review them.")],
};

/** Masked contact that can be revealed once. Every reveal is written to the audit log by the server. */
function Masked({ user, field, masked }: { user: UserRow; field: "email" | "phone"; masked: string }) {
  const tr = useT();
  const [value, setValue] = useState<string | null>(null);
  const { busy, run } = useAction();
  if (!masked) return <span className="muted">–</span>;
  if (value !== null) return <span className="num">{value || "–"}</span>;
  return (
    <span className="adm-masked">
      <span className="num">{masked}</span>
      <button
        type="button"
        className="iconbtn adm-reveal"
        aria-label={tr(field === "email" ? "Show {name}'s email (recorded in the audit log)" : "Show {name}'s phone number (recorded in the audit log)", { name: user.full_name })}
        title={tr("Show (recorded in the audit log)")}
        disabled={busy}
        onClick={() =>
          run(async () => {
            try {
              const r = await api<{ value: string }>(`admin/users/${user.id}/reveal/`, { method: "POST", body: { field } });
              setValue(r.value);
              toast.success(tr("Contact shown"), { description: tr("This view was recorded in the audit log.") });
            } catch (e) {
              toast.error((e as AdminError).message);
            }
          })
        }
      >
        <Icon name="eye" size={15} />
      </button>
    </span>
  );
}

function BlockDialog({ user, onClose, onDone }: { user: UserRow | null; onClose: () => void; onDone: (u: UserRow) => void }) {
  const tr = useT();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);
  const [err, setErr] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    setReason("");
    setNote("");
    setNotify(true);
    setErr("");
  }, [user]);
  if (!user) return null;
  const submit = () =>
    run(async () => {
      if (!reason) return setErr(tk("Choose a reason. It is stored in the audit log."));
      try {
        const u = await api<UserRow & { emailed: boolean }>(`admin/users/${user.id}/block/`, { method: "POST", body: { reason, note, notify } });
        onDone(u);
        toast.success(tr("{name} is blocked", { name: user.full_name }), { description: tr(u.emailed ? "Signed out everywhere and emailed. Recorded in the audit log." : "Signed out everywhere. Recorded in the audit log.") });
      } catch (e) {
        const x = e as AdminError;
        setErr(x.fields.reason || x.message);
      }
    });
  return (
    <Modal
      open
      onClose={onClose}
      busy={busy}
      size="sm"
      title={tr("Block {name}?", { name: user.full_name })}
      desc={tr("They are signed out on every device and can't sign in. Their data is kept.")}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn className="btn-danger" busy={busy} onClick={submit}>
            {tr("Block user")}
          </Btn>
        </>
      }
    >
      <div className="cellflex">
        <Avatar name={user.full_name} src={user.image_url} tone={roleTone(user.role)} />
        <div>
          <b>{user.full_name}</b>
          <div className="cellsub">
            {tr(roleLabel(user.role))} · <bdi>@{user.username}</bdi>
          </div>
        </div>
      </div>
      <Field label={tr("Reason")} required error={err}>
        {(id, d) => (
          <select id={id} aria-describedby={d} className="select" value={reason} onChange={(e) => (setReason(e.target.value), setErr(""))} data-autofocus>
            <option value="">{tr("Select…")}</option>
            {REASONS.map((r) => (
              // <option key={r}>{r}</option>
              <option key={r} value={r}>
                {tr(r)}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label={tr("Note for the audit log")} hint={tk("Optional details for other admins")}>
        {(id, d) => <textarea id={id} aria-describedby={d} className="textarea" maxLength={250} value={note} onChange={(e) => setNote(e.target.value)} />}
      </Field>
      <label className="check">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        {tr("Email the user that their account was blocked")}
      </label>
    </Modal>
  );
}

function InviteDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const tr = useT();
  const blank = { first_name: "", last_name: "", username: "", email: "", contact_no: "", role: "" };
  const [f, setF] = useState(blank);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (open) {
      setF(blank);
      setErrs({});
      setTop("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    setErrs({ ...errs, [k]: "" });
  };
  const submit = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!f.first_name.trim()) e.first_name = tk("Enter a first name.");
      if (!/^[\w.-]{3,50}$/.test(f.username.trim())) e.username = tk("3 to 50 letters, numbers, dots, dashes or underscores.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = tk("Enter a valid email address.");
      if (!f.role) e.role = tk("Choose a role.");
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        const u = await api<UserRow & { emailed: boolean }>("admin/users/", { method: "POST", body: { ...f, username: f.username.trim(), email: f.email.trim() } });
        toast.success(tr("Account created"), { description: u.emailed ? tr("{name} got an email explaining how to set a password.", { name: u.full_name }) : tr("The email didn't send. Share the username and ask them to use Forgot password.") });
        onDone();
      } catch (x) {
        const a = x as AdminError;
        setErrs(a.fields);
        setTop(Object.keys(a.fields).length ? "" : a.message);
      }
    });
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      title={tr("Invite a user")}
      desc={tr("We create the account and email them how to choose their own password. Passwords are never sent.")}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn busy={busy} onClick={submit}>
            {tr("Send invite")}
          </Btn>
        </>
      }
    >
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{tr(top)}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        <Field label={tr("First name")} required error={errs.first_name}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.first_name} value={f.first_name} onChange={set("first_name")} maxLength={150} placeholder={tr("e.g. Asad")} autoComplete="off" />}
        </Field>
        <Field label={tr("Last name")} error={errs.last_name}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.last_name} value={f.last_name} onChange={set("last_name")} maxLength={150} placeholder={tr("e.g. Khan")} autoComplete="off" />}
        </Field>
        <Field label={tr("Username")} required error={errs.username}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.username} value={f.username} onChange={set("username")} maxLength={50} placeholder={tr("e.g. asad_khan")} autoComplete="off" autoCapitalize="none" dir="ltr" />}
        </Field>
        <Field label={tr("Phone")} error={errs.contact_no}>
          {(id, d) => <Input id={id} aria-describedby={d} type="tel" value={f.contact_no} onChange={set("contact_no")} maxLength={20} placeholder={tr("e.g. 0300 1234567")} dir="ltr" />}
        </Field>
        <Field label={tr("Email")} required full error={errs.email}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.email} type="email" value={f.email} onChange={set("email")} maxLength={100} placeholder="name@example.com" dir="ltr" />}
        </Field>
        <Field label={tr("Role")} required full error={errs.role} hint={tk("Admins are added on the server, not here.")}>
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.role} onChange={set("role")}>
              <option value="">{tr("Select…")}</option>
              <option value="Farmer">{tr("Farm owner")}</option>
              <option value="Shop Owner">{tr("Shop owner")}</option>
              <option value="Customer">{tr("Customer")}</option>
            </select>
          )}
        </Field>
      </div>
    </Modal>
  );
}

function DeleteDialog({ user, onClose, onDone }: { user: UserDetail | null; onClose: () => void; onDone: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    setTyped("");
    setErr("");
  }, [user]);
  if (!user) return null;
  // const lose = [user.farms.length ? `${user.farms.length} farm${user.farms.length > 1 ? "s" : ""} and their cows` : "", user.shops.length ? `${user.shops.length} shop${user.shops.length > 1 ? "s" : ""}` : "", user.orders ? `${user.orders} orders` : ""].filter(Boolean);
  const lose = [
    user.farms.length ? tr("{farms} and their cows", { farms: fm.plural(user.farms.length, "farm") }) : "",
    user.shops.length ? fm.plural(user.shops.length, "shop") : "",
    user.orders ? tr(user.orders === 1 ? "{n} order" : "{n} orders", { n: fm.num(user.orders) }) : "",
  ].filter(Boolean);
  return (
    <Modal
      open
      alert
      onClose={onClose}
      busy={busy}
      size="sm"
      title={tr("Delete {name}?", { name: user.full_name })}
      desc={lose.length ? tr("This permanently removes the account and {what}. It can't be undone.", { what: lose.join(tr(", ")) }) : tr("This permanently removes the account. It can't be undone.")}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            {tr("Cancel")}
          </button>
          <Btn
            className="btn-danger"
            busy={busy}
            disabled={typed !== user.username}
            onClick={() =>
              run(async () => {
                try {
                  await api(`admin/users/${user.id}/`, { method: "DELETE", body: { confirm_username: typed } });
                  toast.success(tr("{name} was deleted", { name: user.full_name }), { description: tr("Recorded in the audit log.") });
                  onDone();
                } catch (e) {
                  setErr((e as AdminError).message);
                }
              })
            }
          >
            {tr("Delete account")}
          </Btn>
        </>
      }
    >
      <Field label={tr("Type {username} to confirm", { username: user.username })} error={err}>
        {(id, d) => <Input id={id} aria-describedby={d} value={typed} onChange={(e) => (setTyped(e.target.value), setErr(""))} autoComplete="off" autoCapitalize="none" spellCheck={false} dir="ltr" data-autofocus />}
      </Field>
    </Modal>
  );
}

function UserDrawer({ id, version, onClose, onBlock, onChanged }: { id: number | null; version: number; onClose: () => void; onBlock: (u: UserRow) => void; onChanged: () => void }) {
  const tr = useT();
  const fm = useFmt();
  const fmtDate = (iso: string | null | undefined) => fm.date(iso);
  const { data: u, error, reload, setData } = useApi<UserDetail>(id ? `admin/users/${id}/` : null);
  useEffect(() => {
    if (version) reload();
  }, [version, reload]);
  const [del, setDel] = useState<UserDetail | null>(null);
  const [unblock, setUnblock] = useState(false);
  const { busy, run } = useAction();
  const cur = u && u.id === id ? u : null;
  useEffect(() => setData(null), [id, setData]);
  return (
    <>
      <Drawer
        open={id !== null}
        onClose={onClose}
        label={cur ? tr("User {name}", { name: cur.full_name }) : tr("User")}
        footer={
          cur && !cur.is_self && cur.role !== "Admin" ? (
            <>
              <button type="button" className="btn btn-ghost" style={{ color: "var(--bad)", marginInlineEnd: "auto" }} onClick={() => setDel(cur)}>
                <Icon name="trash" size={16} />
                {tr("Delete")}
              </button>
              {cur.is_blocked ? (
                <button type="button" className="btn btn-primary" onClick={() => setUnblock(true)}>
                  {tr("Unblock")}
                </button>
              ) : (
                <button type="button" className="btn btn-soft-danger" onClick={() => onBlock(cur)}>
                  <Icon name="ban" size={16} />
                  {tr("Block")}
                </button>
              )}
            </>
          ) : undefined
        }
      >
        {error && !cur ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !cur ? (
          <SkeletonRows rows={5} cols={2} />
        ) : (
          <>
            <div className="adm-dhead">
              <Avatar name={cur.full_name} src={cur.image_url} size="lg" tone={roleTone(cur.role)} />
              <div>
                <h2>{cur.full_name}</h2>
                <div className="chips">
                  <RoleChip role={cur.role} />
                  <span className={`chip ${cur.is_blocked ? "chip-bad" : "chip-ok"}`}>{cur.is_blocked ? tr("Blocked") : tr("Active")}</span>
                  {cur.is_self && <span className="chip chip-brand">{tr("You")}</span>}
                </div>
              </div>
            </div>
            {cur.is_blocked && (
              <div className="alert alert-bad">
                <Icon name="ban" size={18} />
                <div>
                  <b>{cur.blocked_at ? tr("Blocked on {date}", { date: fmtDate(cur.blocked_at) }) : tr("Blocked")}</b>
                  <p>
                    {cur.block_reason ? tr(cur.block_reason) : tr("No reason recorded")}
                    {cur.blocked_by ? ` · ${tr("by {name}", { name: cur.blocked_by })}` : ""}
                  </p>
                </div>
              </div>
            )}
            <dl className="kv">
              <dt>{tr("Username")}</dt>
              <dd>
                <bdi>@{cur.username}</bdi>
              </dd>
              <dt>{tr("Email")}</dt>
              <dd>
                <Masked user={cur} field="email" masked={cur.email_masked} />
              </dd>
              <dt>{tr("Phone")}</dt>
              <dd>
                <Masked user={cur} field="phone" masked={cur.phone_masked} />
              </dd>
              {(cur.place_name || cur.place_location) && (
                <>
                  <dt>{tr("Location")}</dt>
                  <dd>{[cur.place_name, cur.place_location].filter(Boolean).join(", ")}</dd>
                </>
              )}
              <dt>{tr("Joined")}</dt>
              <dd>{fmtDate(cur.date_joined)}</dd>
              <dt>{tr("Last sign-in")}</dt>
              <dd>{cur.last_login ? fmtDate(cur.last_login) : tr("Never")}</dd>
              {cur.orders !== null && (
                <>
                  <dt>{tr("Orders")}</dt>
                  <dd>{fm.num(cur.orders)}</dd>
                </>
              )}
            </dl>
            {cur.role === "Farmer" && (
              <div className="adm-sec">
                <h4>{tr("Farms")}</h4>
                {cur.farms.length ? (
                  <div className="card">
                    {cur.farms.map((f) => (
                      <div className="row" key={f.id}>
                        <span className="thumb tone-herd">
                          <Icon name="farm" size={18} />
                        </span>
                        <div>
                          <b>{f.name || tr("Farm {n}", { n: f.id })}</b>
                          <p className="small muted">
                            {fm.plural(f.cows, "cow")}
                            {f.location ? ` · ${f.location}` : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted small">{tr("No farms added yet.")}</p>
                )}
              </div>
            )}
            {cur.subscriptions.length > 0 && (
              <div className="adm-sec">
                <h4>{tr("Subscriptions")}</h4>
                <div className="card">
                  {cur.subscriptions.map((s, i) => (
                    <div className="row" key={i}>
                      <span className="thumb tone-ins">
                        <Icon name="layers" size={18} />
                      </span>
                      <div style={{ flex: 1 }}>
                        <b>
                          {tr(s.plan)} · {tr(s.duration)}
                        </b>
                        <p className="small muted">{fm.plural(s.devices, "collar")}</p>
                      </div>
                      <span className={`chip ${s.status === "Active" ? "chip-ok" : ""}`}>{tr(s.status)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {cur.role === "Shop Owner" && (
              <div className="adm-sec">
                <h4>{tr("Shops")}</h4>
                {cur.shops.length ? (
                  <div className="card">
                    {cur.shops.map((s) => (
                      <div className="row" key={s.id}>
                        <span className="thumb tone-land">
                          <Icon name="store" size={18} />
                        </span>
                        <div style={{ flex: 1 }}>
                          <b>{s.name || tr("Shop {n}", { n: s.id })}</b>
                          <p className="small muted">{fm.plural(s.products, "product")}</p>
                        </div>
                        <span className={`chip ${s.status === "Open" ? "chip-ok" : ""}`}>{tr(s.status)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted small">{tr("No shops added yet.")}</p>
                )}
              </div>
            )}
          </>
        )}
      </Drawer>
      <DeleteDialog
        user={del}
        onClose={() => setDel(null)}
        onDone={() => {
          setDel(null);
          onClose();
          onChanged();
        }}
      />
      <Modal
        open={unblock && !!cur}
        alert
        size="sm"
        busy={busy}
        onClose={() => setUnblock(false)}
        title={cur ? tr("Unblock {name}?", { name: cur.full_name }) : tr("Unblock")}
        // desc={cur ? `${cur.block_reason ? `Blocked for “${cur.block_reason}”${cur.blocked_by ? ` by ${cur.blocked_by}` : ""}. ` : ""}They will be able to sign in again.` : ""}
        desc={
          cur
            ? (cur.block_reason
                ? cur.blocked_by
                  ? tr("Blocked for “{reason}” by {name}. ", { reason: tr(cur.block_reason), name: cur.blocked_by })
                  : tr("Blocked for “{reason}”. ", { reason: tr(cur.block_reason) })
                : "") + tr("They will be able to sign in again.")
            : ""
        }
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setUnblock(false)} disabled={busy}>
              {tr("Cancel")}
            </button>
            <Btn
              busy={busy}
              onClick={() =>
                run(async () => {
                  if (!cur) return;
                  try {
                    await api(`admin/users/${cur.id}/unblock/`, { method: "POST" });
                    toast.success(tr("{name} can sign in again", { name: cur.full_name }), { description: tr("Recorded in the audit log.") });
                    setUnblock(false);
                    reload();
                    onChanged();
                  } catch (e) {
                    toast.error((e as AdminError).message);
                  }
                })
              }
            >
              {tr("Unblock")}
            </Btn>
          </>
        }
      />
    </>
  );
}

export default function Users() {
  const url = useUrlState();
  const tr = useT();
  const fm = useFmt();
  const { refreshCounts } = useAdmin();
  const tab = TABS.some((t) => t.key === url.get("tab")) ? url.get("tab") : "all";
  const q = url.get("q");
  const joined = url.get("joined");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const open = parseInt(url.get("open"), 10) || null;
  const { data, error, loading, reload } = useApi<List>(qs("admin/users/", { tab, q, joined, page }));
  const [invite, setInvite] = useState(false);
  const [block, setBlock] = useState<UserRow | null>(null);
  // const [exporting, setExporting] = useState(false);  // old CSV button
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (error?.status === 404 && page > 1) url.set({ page: null });
  }, [error, page, url]);

  const changed = () => {
    reload();
    refreshCounts();
    setVersion((v) => v + 1);
  };
  const openUser = (u: UserRow) => url.set({ open: u.id }, { resetPage: false });
  const counts = data?.counts;
  const total = counts?.all ?? 0;

  const actions = (u: UserRow) =>
    u.is_self ? (
      <span className="small muted">{tr("You")}</span>
    ) : u.role === "Admin" ? (
      <span className="small muted" title={tr("Admin accounts can't be blocked here")}>
        –<span className="sr">{tr("No actions for admin accounts")}</span>
      </span>
    ) : u.is_blocked ? (
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openUser(u)}>
        {tr("Review")}
      </button>
    ) : (
      <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setBlock(u)} aria-label={tr("Block {name}", { name: u.full_name })}>
        {tr("Block")}
      </button>
    );

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{tr("Users")}</h1>
          <p>{counts ? tr("{n} accounts · {b} blocked", { n: fm.num(total), b: fm.num(counts.blocked) }) : tr("Loading accounts…")}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setInvite(true)}>
            <Icon name="plus" size={16} />
            {tr("Invite user")}
          </button>
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="tabs" role="tablist" aria-label={tr("Filter by role")}>
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`tab${tab === t.key ? " is-active" : ""}`} onClick={() => url.set({ tab: t.key === "all" ? null : t.key })}>
              {tr(t.label)}
              {counts && <span className="n">{fm.num(counts[t.key] ?? 0)}</span>}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder={tr("Search name, username or email")} label={tr("Search users")} />
          <select className="select" aria-label={tr("Joined")} value={joined} onChange={(e) => url.set({ joined: e.target.value })}>
            <option value="">{tr("Joined any time")}</option>
            <option value="30d">{tr("Joined in the last 30 days")}</option>
            <option value="year">{tr("Joined this year")}</option>
          </select>
          <div className="adm-tool-end">
            <span className="privacy">
              <Icon name="lock" size={13} />
              {tr("Contacts are masked; showing one is logged")}
            </span>
            {/* Was a CSV-only button calling download(qs("admin/export/users/", { tab, q, joined })). */}
            <ExportMenu path="admin/export/users/" params={{ tab, q, joined }} noun={tk("users")} personal dateRange />
          </div>
        </div>
        {error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          q || joined ? (
            <EmptyState art="search" title={tr("No matching users")} text={tr("Try another name, or clear the filters.")} action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, joined: null })}>{tr("Clear filters")}</button>} />
          ) : (
            <EmptyState art={tab === "blocked" ? "blocked" : "users"} title={tr(EMPTY[tab][0])} text={tr(EMPTY[tab][1])} />
          )
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
            <DataTable
              label={tr("Users")}
              rows={data.results}
              onOpen={openUser}
              lead={(u) => <Avatar name={u.full_name} src={u.image_url} tone={roleTone(u.role)} />}
              title={(u) => u.full_name}
              // sub={(u) => `${tr(roleLabel(u.role))} · @${u.username}`}
              sub={(u) => (<>{tr(roleLabel(u.role))} · <bdi>@{u.username}</bdi></>)}
              trail={(u) => <span className={`chip ${u.is_blocked ? "chip-bad" : "chip-ok"}`}>{u.is_blocked ? tr("Blocked") : tr("Active")}</span>}
              cols={[
                {
                  key: "user",
                  head: tr("User"),
                  cell: (u) => (
                    <CellButton onClick={() => openUser(u)} label={tr("Open {name}", { name: u.full_name })}>
                      <span className="cellflex">
                        <Avatar name={u.full_name} src={u.image_url} tone={roleTone(u.role)} />
                        <span>
                          <b>{u.full_name}</b>
                          <span className="cellsub" style={{ display: "block" }}>
                            <bdi>@{u.username}</bdi>
                          </span>
                        </span>
                      </span>
                    </CellButton>
                  ),
                },
                { key: "role", head: tr("Role"), cell: (u) => <RoleChip role={u.role} /> },
                // Email and phone share one column so the row (and its actions) fits without sideways scrolling.
                {
                  key: "contact",
                  head: tr("Contact"),
                  cell: (u) => (
                    <span className="adm-contact">
                      <Masked user={u} field="email" masked={u.email_masked} />
                      <Masked user={u} field="phone" masked={u.phone_masked} />
                    </span>
                  ),
                },
                // Was className "nowrap": hidden up to 1100px so status and actions fit without sideways scrolling; the date stays in the user panel.
                { key: "joined", head: tr("Joined"), className: "nowrap adm-hide-md", cell: (u) => fm.date(u.date_joined) },
                { key: "status", head: tr("Status"), cell: (u) => <span className={`chip ${u.is_blocked ? "chip-bad" : "chip-ok"}`}>{u.is_blocked ? tr("Blocked") : tr("Active")}</span> },
                { key: "act", head: "", className: "r", cell: actions },
              ]}
            />
            <Pager page={data.page} pages={data.pages} count={data.count} noun={tr("users")} onPage={(p) => url.set({ page: p })} />
          </div>
        )}
      </div>
      <InviteDialog
        open={invite}
        onClose={() => setInvite(false)}
        onDone={() => {
          setInvite(false);
          changed();
        }}
      />
      <BlockDialog
        user={block}
        onClose={() => setBlock(null)}
        onDone={() => {
          setBlock(null);
          changed();
        }}
      />
      <UserDrawer id={open} version={version} onClose={() => url.set({ open: null }, { resetPage: false })} onBlock={(u) => setBlock(u)} onChanged={changed} />
    </>
  );
}
