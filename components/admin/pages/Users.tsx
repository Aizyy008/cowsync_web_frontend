"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, download, type Page, type UserDetail, type UserRow } from "@/lib/admin/api";
import { fmtDate, qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { useAdmin } from "../AdminShell";
import { Avatar, Btn, CellButton, DataTable, Drawer, EmptyState, ErrorState, Field, Input, Modal, Pager, RoleChip, roleLabel, roleTone, SearchBox, SkeletonRows } from "../ui";

type List = Page<UserRow> & { counts: Record<string, number> };
const TABS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "farmer", label: "Farmers" },
  { key: "shop", label: "Shop owners" },
  { key: "customer", label: "Customers" },
  { key: "admin", label: "Admins" },
  { key: "blocked", label: "Blocked" },
];
const REASONS = ["Payment fraud or chargeback", "Abusive behaviour", "Fake or duplicate account", "Requested by the user", "Other"];
const EMPTY: Record<string, [string, string]> = {
  all: ["No users yet", "People who sign up in the app or on the website appear here."],
  farmer: ["No farm owners yet", "Farm owners sign up on the website or in the app."],
  shop: ["No shop owners yet", "Shop owners join from the CowSync app."],
  customer: ["No customers yet", "Customers join from the CowSync app."],
  admin: ["No other admins", "Admin accounts are created on the server, not from this console."],
  blocked: ["Nobody is blocked", "Blocked accounts appear here with the reason, so you can review them."],
};

/** Masked contact that can be revealed once. Every reveal is written to the audit log by the server. */
function Masked({ user, field, masked }: { user: UserRow; field: "email" | "phone"; masked: string }) {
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
        aria-label={`Show ${user.full_name}'s ${field === "email" ? "email" : "phone number"} (recorded in the audit log)`}
        title="Show (recorded in the audit log)"
        disabled={busy}
        onClick={() =>
          run(async () => {
            try {
              const r = await api<{ value: string }>(`admin/users/${user.id}/reveal/`, { method: "POST", body: { field } });
              setValue(r.value);
              toast.success("Contact shown", { description: "This view was recorded in the audit log." });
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
      if (!reason) return setErr("Choose a reason. It is stored in the audit log.");
      try {
        const u = await api<UserRow & { emailed: boolean }>(`admin/users/${user.id}/block/`, { method: "POST", body: { reason, note, notify } });
        onDone(u);
        toast.success(`${user.full_name} is blocked`, { description: `Signed out everywhere${u.emailed ? " and emailed" : ""}. Recorded in the audit log.` });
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
      title={`Block ${user.full_name}?`}
      desc="They are signed out on every device and can't sign in. Their data is kept."
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <Btn className="btn-danger" busy={busy} onClick={submit}>
            Block user
          </Btn>
        </>
      }
    >
      <div className="cellflex">
        <Avatar name={user.full_name} src={user.image_url} tone={roleTone(user.role)} />
        <div>
          <b>{user.full_name}</b>
          <div className="cellsub">
            {roleLabel(user.role)} · @{user.username}
          </div>
        </div>
      </div>
      <Field label="Reason" required error={err}>
        {(id, d) => (
          <select id={id} aria-describedby={d} className="select" value={reason} onChange={(e) => (setReason(e.target.value), setErr(""))} data-autofocus>
            <option value="">Select…</option>
            {REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Note for the audit log" hint="Optional details for other admins">
        {(id, d) => <textarea id={id} aria-describedby={d} className="textarea" maxLength={250} value={note} onChange={(e) => setNote(e.target.value)} />}
      </Field>
      <label className="check">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        Email the user that their account was blocked
      </label>
    </Modal>
  );
}

function InviteDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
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
      if (!f.first_name.trim()) e.first_name = "Enter a first name.";
      if (!/^[\w.-]{3,50}$/.test(f.username.trim())) e.username = "3 to 50 letters, numbers, dots, dashes or underscores.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
      if (!f.role) e.role = "Choose a role.";
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        const u = await api<UserRow & { emailed: boolean }>("admin/users/", { method: "POST", body: { ...f, username: f.username.trim(), email: f.email.trim() } });
        toast.success("Account created", { description: u.emailed ? `${u.full_name} got an email explaining how to set a password.` : "The email didn't send. Share the username and ask them to use Forgot password." });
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
      title="Invite a user"
      desc="We create the account and email them how to choose their own password. Passwords are never sent."
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <Btn busy={busy} onClick={submit}>
            Send invite
          </Btn>
        </>
      }
    >
      {top && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div>
            <p>{top}</p>
          </div>
        </div>
      )}
      <div className="form-grid">
        <Field label="First name" required error={errs.first_name}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.first_name} value={f.first_name} onChange={set("first_name")} maxLength={150} placeholder="e.g. Asad" autoComplete="off" />}
        </Field>
        <Field label="Last name" error={errs.last_name}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.last_name} value={f.last_name} onChange={set("last_name")} maxLength={150} placeholder="e.g. Khan" autoComplete="off" />}
        </Field>
        <Field label="Username" required error={errs.username}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.username} value={f.username} onChange={set("username")} maxLength={50} placeholder="e.g. asad_khan" autoComplete="off" autoCapitalize="none" />}
        </Field>
        <Field label="Phone" error={errs.contact_no}>
          {(id, d) => <Input id={id} aria-describedby={d} type="tel" value={f.contact_no} onChange={set("contact_no")} maxLength={20} placeholder="e.g. 0300 1234567" />}
        </Field>
        <Field label="Email" required full error={errs.email}>
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.email} type="email" value={f.email} onChange={set("email")} maxLength={100} placeholder="name@example.com" />}
        </Field>
        <Field label="Role" required full error={errs.role} hint="Admins are added on the server, not here.">
          {(id, d) => (
            <select id={id} aria-describedby={d} className="select" value={f.role} onChange={set("role")}>
              <option value="">Select…</option>
              <option value="Farmer">Farm owner</option>
              <option value="Shop Owner">Shop owner</option>
              <option value="Customer">Customer</option>
            </select>
          )}
        </Field>
      </div>
    </Modal>
  );
}

function DeleteDialog({ user, onClose, onDone }: { user: UserDetail | null; onClose: () => void; onDone: () => void }) {
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    setTyped("");
    setErr("");
  }, [user]);
  if (!user) return null;
  const lose = [user.farms.length ? `${user.farms.length} farm${user.farms.length > 1 ? "s" : ""} and their cows` : "", user.shops.length ? `${user.shops.length} shop${user.shops.length > 1 ? "s" : ""}` : "", user.orders ? `${user.orders} orders` : ""].filter(Boolean);
  return (
    <Modal
      open
      alert
      onClose={onClose}
      busy={busy}
      size="sm"
      title={`Delete ${user.full_name}?`}
      desc={lose.length ? `This permanently removes the account and ${lose.join(", ")}. It can't be undone.` : "This permanently removes the account. It can't be undone."}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <Btn
            className="btn-danger"
            busy={busy}
            disabled={typed !== user.username}
            onClick={() =>
              run(async () => {
                try {
                  await api(`admin/users/${user.id}/`, { method: "DELETE", body: { confirm_username: typed } });
                  toast.success(`${user.full_name} was deleted`, { description: "Recorded in the audit log." });
                  onDone();
                } catch (e) {
                  setErr((e as AdminError).message);
                }
              })
            }
          >
            Delete account
          </Btn>
        </>
      }
    >
      <Field label={`Type ${user.username} to confirm`} error={err}>
        {(id, d) => <Input id={id} aria-describedby={d} value={typed} onChange={(e) => (setTyped(e.target.value), setErr(""))} autoComplete="off" autoCapitalize="none" spellCheck={false} data-autofocus />}
      </Field>
    </Modal>
  );
}

function UserDrawer({ id, version, onClose, onBlock, onChanged }: { id: number | null; version: number; onClose: () => void; onBlock: (u: UserRow) => void; onChanged: () => void }) {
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
        label={cur ? `User ${cur.full_name}` : "User"}
        footer={
          cur && !cur.is_self && cur.role !== "Admin" ? (
            <>
              <button type="button" className="btn btn-ghost" style={{ color: "var(--bad)", marginRight: "auto" }} onClick={() => setDel(cur)}>
                <Icon name="trash" size={16} />
                Delete
              </button>
              {cur.is_blocked ? (
                <button type="button" className="btn btn-primary" onClick={() => setUnblock(true)}>
                  Unblock
                </button>
              ) : (
                <button type="button" className="btn btn-soft-danger" onClick={() => onBlock(cur)}>
                  <Icon name="ban" size={16} />
                  Block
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
                  <span className={`chip ${cur.is_blocked ? "chip-bad" : "chip-ok"}`}>{cur.is_blocked ? "Blocked" : "Active"}</span>
                  {cur.is_self && <span className="chip chip-brand">You</span>}
                </div>
              </div>
            </div>
            {cur.is_blocked && (
              <div className="alert alert-bad">
                <Icon name="ban" size={18} />
                <div>
                  <b>Blocked{cur.blocked_at ? ` on ${fmtDate(cur.blocked_at)}` : ""}</b>
                  <p>
                    {cur.block_reason || "No reason recorded"}
                    {cur.blocked_by ? ` · by ${cur.blocked_by}` : ""}
                  </p>
                </div>
              </div>
            )}
            <dl className="kv">
              <dt>Username</dt>
              <dd>@{cur.username}</dd>
              <dt>Email</dt>
              <dd>
                <Masked user={cur} field="email" masked={cur.email_masked} />
              </dd>
              <dt>Phone</dt>
              <dd>
                <Masked user={cur} field="phone" masked={cur.phone_masked} />
              </dd>
              {(cur.place_name || cur.place_location) && (
                <>
                  <dt>Location</dt>
                  <dd>{[cur.place_name, cur.place_location].filter(Boolean).join(", ")}</dd>
                </>
              )}
              <dt>Joined</dt>
              <dd>{fmtDate(cur.date_joined)}</dd>
              <dt>Last sign-in</dt>
              <dd>{cur.last_login ? fmtDate(cur.last_login) : "Never"}</dd>
              {cur.orders !== null && (
                <>
                  <dt>Orders</dt>
                  <dd>{cur.orders.toLocaleString("en-US")}</dd>
                </>
              )}
            </dl>
            {cur.role === "Farmer" && (
              <div className="adm-sec">
                <h4>Farms</h4>
                {cur.farms.length ? (
                  <div className="card">
                    {cur.farms.map((f) => (
                      <div className="row" key={f.id}>
                        <span className="thumb tone-herd">
                          <Icon name="farm" size={18} />
                        </span>
                        <div>
                          <b>{f.name || `Farm ${f.id}`}</b>
                          <p className="small muted">
                            {f.cows} {f.cows === 1 ? "cow" : "cows"}
                            {f.location ? ` · ${f.location}` : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted small">No farms added yet.</p>
                )}
              </div>
            )}
            {cur.subscriptions.length > 0 && (
              <div className="adm-sec">
                <h4>Subscriptions</h4>
                <div className="card">
                  {cur.subscriptions.map((s, i) => (
                    <div className="row" key={i}>
                      <span className="thumb tone-ins">
                        <Icon name="layers" size={18} />
                      </span>
                      <div style={{ flex: 1 }}>
                        <b>
                          {s.plan} · {s.duration}
                        </b>
                        <p className="small muted">{s.devices} collars</p>
                      </div>
                      <span className={`chip ${s.status === "Active" ? "chip-ok" : ""}`}>{s.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {cur.role === "Shop Owner" && (
              <div className="adm-sec">
                <h4>Shops</h4>
                {cur.shops.length ? (
                  <div className="card">
                    {cur.shops.map((s) => (
                      <div className="row" key={s.id}>
                        <span className="thumb tone-land">
                          <Icon name="store" size={18} />
                        </span>
                        <div style={{ flex: 1 }}>
                          <b>{s.name || `Shop ${s.id}`}</b>
                          <p className="small muted">{s.products} products</p>
                        </div>
                        <span className={`chip ${s.status === "Open" ? "chip-ok" : ""}`}>{s.status}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted small">No shops added yet.</p>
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
        title={cur ? `Unblock ${cur.full_name}?` : "Unblock"}
        desc={cur ? `${cur.block_reason ? `Blocked for “${cur.block_reason}”${cur.blocked_by ? ` by ${cur.blocked_by}` : ""}. ` : ""}They will be able to sign in again.` : ""}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setUnblock(false)} disabled={busy}>
              Cancel
            </button>
            <Btn
              busy={busy}
              onClick={() =>
                run(async () => {
                  if (!cur) return;
                  try {
                    await api(`admin/users/${cur.id}/unblock/`, { method: "POST" });
                    toast.success(`${cur.full_name} can sign in again`, { description: "Recorded in the audit log." });
                    setUnblock(false);
                    reload();
                    onChanged();
                  } catch (e) {
                    toast.error((e as AdminError).message);
                  }
                })
              }
            >
              Unblock
            </Btn>
          </>
        }
      />
    </>
  );
}

export default function Users() {
  const url = useUrlState();
  const { refreshCounts } = useAdmin();
  const tab = TABS.some((t) => t.key === url.get("tab")) ? url.get("tab") : "all";
  const q = url.get("q");
  const joined = url.get("joined");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const open = parseInt(url.get("open"), 10) || null;
  const { data, error, loading, reload } = useApi<List>(qs("admin/users/", { tab, q, joined, page }));
  const [invite, setInvite] = useState(false);
  const [block, setBlock] = useState<UserRow | null>(null);
  const [exporting, setExporting] = useState(false);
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
      <span className="small muted">You</span>
    ) : u.role === "Admin" ? (
      <span className="small muted" title="Admin accounts can't be blocked here">
        –<span className="sr">No actions for admin accounts</span>
      </span>
    ) : u.is_blocked ? (
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openUser(u)}>
        Review
      </button>
    ) : (
      <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => setBlock(u)} aria-label={`Block ${u.full_name}`}>
        Block
      </button>
    );

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Users</h1>
          <p>{counts ? `${total.toLocaleString("en-US")} accounts · ${counts.blocked.toLocaleString("en-US")} blocked` : "Loading accounts…"}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setInvite(true)}>
            <Icon name="plus" size={16} />
            Invite user
          </button>
        </div>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="tabs" role="tablist" aria-label="Filter by role">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`tab${tab === t.key ? " is-active" : ""}`} onClick={() => url.set({ tab: t.key === "all" ? null : t.key })}>
              {t.label}
              {counts && <span className="n">{(counts[t.key] ?? 0).toLocaleString("en-US")}</span>}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <SearchBox value={q} onChange={(v) => url.set({ q: v })} placeholder="Search name, username or email" label="Search users" />
          <select className="select" aria-label="Joined" value={joined} onChange={(e) => url.set({ joined: e.target.value })}>
            <option value="">Joined any time</option>
            <option value="30d">Joined in the last 30 days</option>
            <option value="year">Joined this year</option>
          </select>
          <div className="adm-tool-end">
            <span className="privacy">
              <Icon name="lock" size={13} />
              Contacts are masked; showing one is logged
            </span>
            <Btn
              className="btn-secondary btn-sm"
              busy={exporting}
              onClick={async () => {
                setExporting(true);
                try {
                  await download(qs("admin/export/users/", { tab, q, joined }), "cowsync-users.csv");
                  toast.success("Export ready", { description: "The file has personal data. Store it safely." });
                } catch (e) {
                  toast.error((e as AdminError).message);
                } finally {
                  setExporting(false);
                }
              }}
            >
              <Icon name="download" size={15} />
              Export CSV
            </Btn>
          </div>
        </div>
        {error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows />
        ) : data.results.length === 0 ? (
          q || joined ? (
            <EmptyState art="search" title="No matching users" text="Try another name, or clear the filters." action={<button type="button" className="btn btn-secondary" onClick={() => url.set({ q: null, joined: null })}>Clear filters</button>} />
          ) : (
            <EmptyState art={tab === "blocked" ? "blocked" : "users"} title={EMPTY[tab][0]} text={EMPTY[tab][1]} />
          )
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: "opacity .15s" }} aria-busy={loading}>
            <DataTable
              label="Users"
              rows={data.results}
              onOpen={openUser}
              lead={(u) => <Avatar name={u.full_name} src={u.image_url} tone={roleTone(u.role)} />}
              title={(u) => u.full_name}
              sub={(u) => `${roleLabel(u.role)} · @${u.username}`}
              trail={(u) => <span className={`chip ${u.is_blocked ? "chip-bad" : "chip-ok"}`}>{u.is_blocked ? "Blocked" : "Active"}</span>}
              cols={[
                {
                  key: "user",
                  head: "User",
                  cell: (u) => (
                    <CellButton onClick={() => openUser(u)} label={`Open ${u.full_name}`}>
                      <span className="cellflex">
                        <Avatar name={u.full_name} src={u.image_url} tone={roleTone(u.role)} />
                        <span>
                          <b>{u.full_name}</b>
                          <span className="cellsub" style={{ display: "block" }}>
                            @{u.username}
                          </span>
                        </span>
                      </span>
                    </CellButton>
                  ),
                },
                { key: "role", head: "Role", cell: (u) => <RoleChip role={u.role} /> },
                // Email and phone share one column so the row (and its actions) fits without sideways scrolling.
                {
                  key: "contact",
                  head: "Contact",
                  cell: (u) => (
                    <span className="adm-contact">
                      <Masked user={u} field="email" masked={u.email_masked} />
                      <Masked user={u} field="phone" masked={u.phone_masked} />
                    </span>
                  ),
                },
                { key: "joined", head: "Joined", className: "nowrap", cell: (u) => fmtDate(u.date_joined) },
                { key: "status", head: "Status", cell: (u) => <span className={`chip ${u.is_blocked ? "chip-bad" : "chip-ok"}`}>{u.is_blocked ? "Blocked" : "Active"}</span> },
                { key: "act", head: "", className: "r", cell: actions },
              ]}
            />
            <Pager page={data.page} pages={data.pages} count={data.count} noun="users" onPage={(p) => url.set({ page: p })} />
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
