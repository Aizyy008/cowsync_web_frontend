"use client";
import { useEffect, useRef, useState } from "react";
import LaunchArt from "@/components/public/launching/LaunchArt";
import ThemeSwitch from "@/components/admin/ThemeSwitch";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import { AdminError, api, signOut, type AuditRow, type Me, type Page } from "@/lib/admin/api";
import { fmtDate, fmtWhen, qs, useAction, useApi, useUrlState } from "@/lib/admin/hooks";
import { password as passwordRule, PASSWORD_HINT, strength, STRENGTH_LABEL } from "@/lib/validation";
import { useAdmin } from "../AdminShell";
import { Avatar, Btn, DataTable, EmptyState, ErrorState, Field, ImagePick, Input, Modal, Pager, SkeletonRows } from "../ui";
import { passwordChanged } from "@/components/console/WeakPasswordNotice";

function Profile() {
  const { me, setMe } = useAdmin();
  const [f, setF] = useState({ first_name: me.first_name, last_name: me.last_name, contact_no: me.contact_no });
  const [img, setImg] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const { busy, run } = useAction();
  const changed = f.first_name !== me.first_name || f.last_name !== me.last_name || f.contact_no !== me.contact_no || !!img;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => (setF({ ...f, [k]: e.target.value }), setErrs({ ...errs, [k]: "" }));
  const save = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!f.first_name.trim()) e.first_name = "Enter your first name.";
      if (!f.last_name.trim()) e.last_name = "Enter your last name.";
      setErrs(e);
      if (Object.keys(e).length) return;
      const fd = new FormData();
      fd.append("first_name", f.first_name.trim());
      fd.append("last_name", f.last_name.trim());
      fd.append("contact_no", f.contact_no.trim());
      if (img) fd.append("image", img);
      try {
        const next = await api<Me>("auth/me/", { method: "PATCH", form: fd });
        setMe(next);
        setImg(null);
        toast.success("Profile saved");
      } catch (x) {
        const a = x as AdminError;
        setErrs({ ...a.fields, ...(Object.keys(a.fields).length ? {} : { image: a.message }) });
      }
    });
  return (
    <div className="card adm-set">
      <div className="card-h">
        <div>
          <h3>Admin information</h3>
          <p>Shown to other admins in the audit log</p>
        </div>
      </div>
      <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="cellflex">
          <Avatar name={me.full_name || me.username} src={me.image_url} size="lg" />
          <div>
            <b>{me.full_name || me.username}</b>
            <div className="cellsub">
              @{me.username} · admin since {fmtDate(me.date_joined)}
            </div>
          </div>
        </div>
        <div className="form-grid">
          <Field label="First name" required error={errs.first_name}>
            {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.first_name} maxLength={150} value={f.first_name} onChange={set("first_name")} autoComplete="given-name" />}
          </Field>
          <Field label="Last name" required error={errs.last_name}>
            {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.last_name} maxLength={150} value={f.last_name} onChange={set("last_name")} autoComplete="family-name" />}
          </Field>
          <Field label="Email" hint="Used for password reset. Changing it needs a server admin.">
            {(id, d) => <Input id={id} aria-describedby={d} value={me.email || "Not set"} readOnly disabled />}
          </Field>
          <Field label="Phone" error={errs.contact_no}>
            {(id, d) => <Input id={id} aria-describedby={d} type="tel" maxLength={30} value={f.contact_no} onChange={set("contact_no")} autoComplete="tel" />}
          </Field>
          <ImagePick label="Profile photo" value={img} current={me.image_url} error={errs.image} onChange={(file, err) => (setImg(file), setErrs({ ...errs, image: err || "" }))} />
        </div>
        <div className="actions">
          <Btn busy={busy} disabled={!changed} onClick={save}>
            Save changes
          </Btn>
        </div>
      </div>
    </div>
  );
}

function Security() {
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false);
  const { busy, run } = useAction();
  const sc = strength(f.next);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => (setF({ ...f, [k]: e.target.value }), setErrs({ ...errs, [k]: "" }));
  const save = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!f.current) e.current = "Enter your current password.";
      if (!passwordRule.safeParse(f.next).success) e.next = "This password doesn't meet the rule above yet.";
      else if (f.next === f.current) e.next = "Choose a password you haven't used here.";
      if (f.confirm !== f.next) e.confirm = "The passwords don't match.";
      setErrs(e);
      if (Object.keys(e).length) return;
      try {
        await api("auth/password/change/", { method: "POST", body: { current_password: f.current, new_password: f.next } });
        setF({ current: "", next: "", confirm: "" });
        passwordChanged();
        toast.success("Password changed", { description: "Other devices are signed out. You stay signed in here." });
      } catch (x) {
        const a = x as AdminError;
        setErrs({ current: a.fields.current_password || "", next: a.fields.new_password || (Object.keys(a.fields).length ? "" : a.message) });
      }
    });
  const type = show ? "text" : "password";
  return (
    <div className="adm-set-grid">
      <div className="card adm-set">
        <div className="card-h">
          <div>
            <h3>Change password</h3>
            <p>{PASSWORD_HINT}</p>
          </div>
        </div>
        <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Current password" required error={errs.current}>
            {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.current} type={type} value={f.current} onChange={set("current")} autoComplete="current-password" maxLength={128} />}
          </Field>
          <div className="form-grid">
            <Field label="New password" required error={errs.next}>
              {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.next} type={type} value={f.next} onChange={set("next")} autoComplete="new-password" maxLength={128} />}
            </Field>
            <Field label="Confirm new password" required error={errs.confirm}>
              {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.confirm} type={type} value={f.confirm} onChange={set("confirm")} autoComplete="new-password" maxLength={128} />}
            </Field>
          </div>
          {f.next && (
            <div className="meter-wrap" aria-live="polite">
              <div className="meter" aria-hidden="true">
                {[1, 2, 3, 4].map((k) => (
                  <span key={k} className={sc >= k ? (sc < 3 ? `on${Math.min(k, 2)}` : "on3") : ""} />
                ))}
              </div>
              <span className="hint">
                Strength: <b>{STRENGTH_LABEL[sc]}</b>
              </span>
            </div>
          )}
          <label className="check">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show passwords
          </label>
          <div className="actions">
            <Btn busy={busy} onClick={save}>
              Update password
            </Btn>
          </div>
        </div>
      </div>
      <div className="card adm-set">
        <div className="card-h">
          <div>
            <h3>Session</h3>
            <p>How your admin sign-in is protected</p>
          </div>
        </div>
        <div className="card-b">
          <div className="adm-check-row">
            <span className="thumb tone-brand">
              <Icon name="clock" size={18} />
            </span>
            <div style={{ flex: 1 }}>
              <b>Short-lived access</b>
              <p className="small muted">Access renews every 15 minutes while you work. You stay signed in for up to 7 days if you chose to on the sign-in page.</p>
            </div>
          </div>
          <div className="adm-check-row">
            <span className="thumb tone-brand">
              <Icon name="shield" size={18} />
            </span>
            <div style={{ flex: 1 }}>
              <b>Changing the password signs out other devices</b>
              <p className="small muted">Blocking an account signs it out everywhere straight away.</p>
            </div>
          </div>
          {/* Removed from view: the sidebar and the account menu already have "Sign out" on every page,
              so this row put the same button on the screen twice.
          <div className="adm-check-row">
            <span className="thumb tone-neutral">
              <Icon name="logout" size={18} />
            </span>
            <div style={{ flex: 1 }}>
              <b>Sign out on this device</b>
              <p className="small muted">Use this on shared computers.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void signOut()}>
              Sign out
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
}

const ACTIONS: Record<string, string> = {
  block: "Blocked",
  unblock: "Unblocked",
  invite: "Invited",
  delete: "Deleted",
  create: "Created",
  update: "Updated",
  publish: "Published",
  unpublish: "Hid",
  reply: "Replied to",
  solve: "Solved",
  reopen: "Reopened",
  export: "Exported",
  reveal_email: "Viewed the email of",
  reveal_phone: "Viewed the phone of",
  pause_site: "Paused",
  resume_site: "Resumed",
};
const TYPES = [
  { value: "", label: "Everything" },
  { value: "user", label: "Users" },
  { value: "farm", label: "Farms" },
  { value: "shop", label: "Shops" },
  { value: "medicine", label: "Medicines" },
  { value: "vet", label: "Veterinarians" },
  { value: "plan", label: "Plans" },
  { value: "device", label: "Devices" },
  { value: "blog", label: "Blog" },
  { value: "query", label: "Support" },
  { value: "site", label: "Website" },
];
const say = (r: AuditRow) => `${ACTIONS[r.action] || r.action} ${r.action === "export" ? r.target_type : r.target || `${r.target_type} ${r.target_id}`}`.trim();

function AuditLog() {
  const url = useUrlState();
  const type = url.get("type");
  const page = Math.max(1, parseInt(url.get("page", "1"), 10) || 1);
  const { data, error, loading, reload } = useApi<Page<AuditRow>>(qs("admin/audit-log/", { type, page }));
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <div className="toolbar">
        <select className="select" aria-label="Show" value={type} onChange={(e) => url.set({ type: e.target.value })}>
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <span className="privacy">
          <Icon name="lock" size={13} />
          The audit log can&apos;t be edited or deleted
        </span>
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <SkeletonRows />
      ) : data.results.length === 0 ? (
        <EmptyState art="audit" title={type ? "Nothing here yet" : "No admin actions yet"} text="Blocks, edits, deletes, replies and exports are recorded here with who did them and when." />
      ) : (
        <div style={{ opacity: loading ? 0.6 : 1 }} aria-busy={loading}>
          <DataTable
            label="Audit log"
            rows={data.results}
            title={say}
            sub={(r) => `${r.actor || "Unknown"} · ${fmtWhen(r.at)}`}
            cols={[
              { key: "when", head: "When", className: "nowrap", cell: (r) => <span title={r.at ? new Date(r.at).toLocaleString("en-GB") : ""}>{fmtWhen(r.at)}</span> },
              { key: "who", head: "Admin", cell: (r) => r.actor || "Unknown" },
              { key: "what", head: "Action", cell: (r) => <b style={{ color: "var(--ink)", fontWeight: 500 }}>{say(r)}</b> },
              { key: "why", head: "Reason or note", cell: (r) => <span className="clip">{r.reason || "–"}</span> },
            ]}
          />
          <Pager page={data.page} pages={data.pages} count={data.count} noun="entries" onPage={(p) => url.set({ page: p })} />
        </div>
      )}
    </div>
  );
}

// ---------- website pause switch ----------
/** "just now", "5 min ago", "yesterday" read mid-sentence; dates stay as they are. */
const since = (iso: string | null | undefined) => {
  const w = fmtWhen(iso);
  return /^(Just now|Yesterday)$/.test(w) ? w.toLowerCase() : w;
};

/** What visitors see while paused: the launching page in miniature, with a link to the full page. */
function LaunchPreview() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The public site's motion script is not here: honour reduced motion for the looping scene ourselves.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) box.current?.querySelector<SVGSVGElement>("svg")?.pauseAnimations();
  }, []);
  return (
    <div className="card adm-set">
      <div className="card-h">
        <div>
          <h3>What visitors see</h3>
          <p>The launching page, shown at cowsync.pk while paused</p>
        </div>
      </div>
      <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="adm-launch" ref={box} aria-hidden="true">
          <div className="adm-launch-copy">
            <b>Something great is growing in the field.</b>
            <span>Launching soon in Pakistan</span>
          </div>
          <div className="adm-launch-art">
            <LaunchArt />
          </div>
        </div>
        <div className="actions">
          <a className="btn btn-secondary" href="/launching" target="_blank" rel="noopener">
            Open full page
          </a>
        </div>
      </div>
    </div>
  );
}
type SiteState = { paused: boolean; updated_at: string | null; updated_by: string };

function Website() {
  const { setSitePaused } = useAdmin();
  const { data, setData, error, loading, reload } = useApi<SiteState>("admin/site/");
  const [ask, setAsk] = useState(false);
  const { busy, run } = useAction();
  const paused = !!data?.paused;
  const flip = () =>
    run(async () => {
      try {
        const next = await api<SiteState>("admin/site/", { method: "PATCH", body: { paused: !paused } });
        setData(next);
        setSitePaused(next.paused);
        setAsk(false);
        toast.success(next.paused ? "Website paused" : "Website is live again", {
          description: next.paused ? "Visitors now see the launching page." : "Everyone can open the full site.",
        });
      } catch (x) {
        toast.error((x as AdminError).message);
      }
    });
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  return (
    <div className="adm-set-grid">
      <div className="card adm-set">
        <div className="card-h">
          <div>
            <h3>Website</h3>
            <p>cowsync.pk for visitors and farmers</p>
          </div>
        </div>
        <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {loading && !data ? (
            <SkeletonRows rows={2} cols={2} />
          ) : (
            <div className="adm-site-row">
              <div>
                <span className={`chip ${paused ? "chip-warn" : "chip-ok"}`}>{paused ? "Paused" : "Live"}</span>
                <div className="cellsub" style={{ marginTop: 6 }}>
                  {paused ? `Since ${since(data?.updated_at)}${data?.updated_by ? ` by ${data.updated_by}` : ""}` : "Everyone can open every page"}
                </div>
              </div>
              <button type="button" role="switch" aria-checked={paused} aria-label="Pause website" className={`switch${paused ? " on" : ""}`} onClick={() => setAsk(true)} disabled={!data || busy} />
            </div>
          )}
          <ul className="adm-site-list">
            <li>While paused, visitors and farmers see the launching page.</li>
            <li>You keep the admin console and can still browse the full site.</li>
            <li>The mobile app is not affected.</li>
          </ul>
        </div>
      </div>
      <LaunchPreview />
      <Modal
        open={ask}
        onClose={() => setAsk(false)}
        busy={busy}
        size="sm"
        title={paused ? "Resume the website?" : "Pause the website?"}
        desc={paused ? "The full site opens again for everyone." : "Everyone except admins sees the launching page until you resume. Search engines keep the CowSync name."}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAsk(false)} disabled={busy}>
              Cancel
            </button>
            <Btn className={paused ? "btn-primary" : "btn-danger"} busy={busy} onClick={flip}>
              {paused ? "Resume website" : "Pause website"}
            </Btn>
          </>
        }
      />
    </div>
  );
}

export default function Settings() {
  const url = useUrlState();
  // const tab = ["security", "audit"].includes(url.get("tab")) ? url.get("tab") : "profile";
  const tab = ["security", "website", "audit"].includes(url.get("tab")) ? url.get("tab") : "profile";
  useEffect(() => {
    document.getElementById("adm-main")?.scrollTo?.({ top: 0 });
  }, [tab]);
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Settings</h1>
          {/* <p>Your admin profile, password and the audit log</p> */}
          <p>Your admin profile, password, the website switch and the audit log</p>
        </div>
      </div>
      <div className="tabs adm-settabs" role="tablist" aria-label="Settings sections" style={{ padding: 0 }}>
        {[
          ["profile", "Profile"],
          ["security", "Password & session"],
          ["website", "Website"],
          ["audit", "Audit log"],
        ].map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`tab${tab === k ? " is-active" : ""}`} onClick={() => url.set({ tab: k === "profile" ? null : k, type: null })}>
            {label}
          </button>
        ))}
      </div>
      {tab === "profile" ? (
        <div className="adm-set-grid">
          <Profile />
          <div className="card adm-set">
            <div className="card-h">
              <div>
                <h3>Appearance</h3>
                <p>Saved on this device. System follows your phone or computer.</p>
              </div>
            </div>
            <div className="card-b">
              <ThemeSwitch label="Colour theme" />
            </div>
          </div>
        </div>
      ) : tab === "security" ? (
        <Security />
      ) : tab === "website" ? (
        <Website />
      ) : (
        <AuditLog />
      )}
    </>
  );
}
