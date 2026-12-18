"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/public/Icon";
import ThemeSwitch from "@/components/console/ThemeSwitch";
import { ExportMenu } from "@/components/console/ExportMenu";
import { Avatar, Btn, Field, ImagePick, Input, Modal, SkeletonRows } from "@/components/console/ui";
import { fmtDate, useAction, useApi, useUrlState } from "@/lib/console/hooks";
import { password as passwordRule, PASSWORD_HINT, strength, STRENGTH_LABEL } from "@/lib/validation";
import type { Me } from "@/lib/admin/api";
import { useFarm } from "./FarmShell";
import { FarmErrorState } from "./bits";
import { api, ConsoleError } from "@/lib/farm/api";
import { passwordChanged } from "@/components/console/WeakPasswordNotice";

function Profile() {
  const { me, setMe } = useFarm();
  const [f, setF] = useState({ first_name: me.first_name, last_name: me.last_name, contact_no: me.contact_no || "" });
  const [img, setImg] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const { busy, run } = useAction();
  const changed = f.first_name !== me.first_name || f.last_name !== me.last_name || f.contact_no !== (me.contact_no || "") || !!img;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => (setF({ ...f, [k]: e.target.value }), setErrs({ ...errs, [k]: "" }));
  const save = () =>
    run(async () => {
      const e: Record<string, string> = {};
      if (!f.first_name.trim()) e.first_name = "Enter your first name.";
      if (!f.last_name.trim()) e.last_name = "Enter your last name.";
      if (f.contact_no.trim() && !/^[+\d][\d\s-]{6,19}$/.test(f.contact_no.trim())) e.contact_no = "Enter a phone number like 0300 1234567.";
      setErrs(e);
      if (Object.keys(e).length) return;
      const fd = new FormData();
      fd.append("first_name", f.first_name.trim());
      fd.append("last_name", f.last_name.trim());
      fd.append("contact_no", f.contact_no.trim());
      if (img) fd.append("image", img);
      try {
        const next = await api<Me>("auth/me", { method: "PATCH", form: fd });
        setMe(next);
        setImg(null);
        toast.success("Profile saved");
      } catch (x) {
        const a = x as ConsoleError;
        setErrs({ ...a.fields, ...(Object.keys(a.fields || {}).length ? {} : { image: a.message }) });
      }
    });
  return (
    <div className="card adm-set">
      <div className="card-h">
        <div>
          <h3>Your details</h3>
          <p>Shown on reports you export and to the CowSync team when you ask for help</p>
        </div>
      </div>
      <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="cellflex">
          <Avatar name={me.full_name || me.username} src={me.image_url} size="lg" />
          <div style={{ minWidth: 0 }}>
            <b>{me.full_name || me.username}</b>
            <div className="cellsub">
              @{me.username} · farmer since {fmtDate(me.date_joined)}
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
          <Field label="Email" hint="Used to reset your password. Contact support to change it.">
            {(id, d) => <Input id={id} aria-describedby={d} value={me.email_masked || me.email || "Not set"} readOnly disabled />}
          </Field>
          <Field label="Phone" error={errs.contact_no}>
            {(id, d) => <Input id={id} aria-describedby={d} invalid={!!errs.contact_no} type="tel" maxLength={20} value={f.contact_no} onChange={set("contact_no")} autoComplete="tel" placeholder="0300 1234567" />}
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

function Password() {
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
        await api("auth/password/change", { method: "POST", body: { current_password: f.current, new_password: f.next } });
        setF({ current: "", next: "", confirm: "" });
        passwordChanged();
        toast.success("Password changed", { description: "Other devices are signed out. You stay signed in here." });
      } catch (x) {
        const a = x as ConsoleError;
        setErrs({ current: a.fields.current_password || "", next: a.fields.new_password || (Object.keys(a.fields).length ? "" : a.message) });
      }
    });
  const type = show ? "text" : "password";
  return (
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
  );
}

function Devices() {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/auth/others", { method: "POST", credentials: "same-origin", headers: { Accept: "application/json" } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error?.message || "Couldn't sign out the other devices. Try again.");
      const n = Number(j.signed_out || 0);
      toast.success(n ? `Signed out ${n === 1 ? "1 other device" : `${n} other devices`}` : "No other device was signed in");
      setAsk(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card adm-set">
      <div className="card-h">
        <div>
          <h3>Devices</h3>
          <p>Phones and computers signed in to your account</p>
        </div>
      </div>
      <div className="card-b">
        <div className="adm-check-row">
          <span className="thumb tone-brand">
            <Icon name="monitor" size={18} />
          </span>
          <div style={{ flex: 1 }}>
            <b>This device stays signed in</b>
            <p className="small muted">Access renews every 15 minutes while you work, and lasts up to 7 days if you ticked “Keep me signed in”.</p>
          </div>
        </div>
        <div className="adm-check-row">
          <span className="thumb tone-alert">
            <Icon name="logout" size={18} />
          </span>
          <div style={{ flex: 1 }}>
            <b>Lost a phone or used a shared computer?</b>
            <p className="small muted">Sign out everywhere except here. The CowSync app on those phones will ask for your password again.</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAsk(true)}>
            Sign out others
          </button>
        </div>
      </div>
      <Modal
        open={ask}
        onClose={() => !busy && setAsk(false)}
        title="Sign out all other devices?"
        desc="Every other phone, tablet and computer signed in to your account is signed out within 15 minutes. You stay signed in here."
        size="sm"
        alert
        busy={busy}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAsk(false)} disabled={busy}>
              Cancel
            </button>
            <Btn busy={busy} onClick={go}>
              Sign them out
            </Btn>
          </>
        }
      />
    </div>
  );
}

type Prefs = { fence: boolean; vitals: boolean; offline: boolean; disease: boolean; milk: boolean; push: boolean; email_high: boolean };
const RULES: { k: keyof Prefs; title: string; text: string; icon: string; tone: string }[] = [
  { k: "fence", title: "Fence breaches", text: "A cow leaves a fence or walks into a no-go zone, confirmed by a second GPS reading.", icon: "fence", tone: "tone-land" },
  { k: "vitals", title: "Vitals out of range", // text: "Temperature, heart rate or blood oxygen stays outside normal for 10 minutes.",
    text: "Temperature or heart rate stays outside normal for 10 minutes. Hot, humid days are flagged as heat stress.", icon: "thermo", tone: "tone-health" },
  { k: "offline", title: "Collar offline", text: "A collar that was reporting goes quiet for 15 minutes.", icon: "wifioff", tone: "tone-neutral" },
  { k: "disease", title: "Disease findings", text: "A collar rule or a photo check records a possible disease.", icon: "steth", tone: "tone-alert" },
  { k: "milk", title: "Milk below usual", text: "A cow's day is under 70% of her 7-day average.", icon: "milk", tone: "tone-herd" },
];
const DELIVERY: { k: keyof Prefs; title: string; text: string; icon: string }[] = [
  { k: "push", title: "Phone notifications", text: "Sent to the CowSync app on your phone.", icon: "phone" },
  { k: "email_high", title: "Email for urgent alerts", text: "Only high-severity alerts, to your account email.", icon: "mail" },
];

function AlertPrefs() {
  const { data, setData, error, reload } = useApi<Prefs>("farm/alerts/preferences");
  const [saving, setSaving] = useState<keyof Prefs | null>(null);
  const flip = async (k: keyof Prefs) => {
    if (!data) return;
    const before = data;
    setData({ ...data, [k]: !data[k] });
    setSaving(k);
    try {
      setData(await api<Prefs>("farm/alerts/preferences", { method: "PATCH", body: { [k]: !before[k] } }));
    } catch (e) {
      setData(before);
      toast.error(e instanceof ConsoleError ? e.message : "Couldn't save that change.");
    } finally {
      setSaving(null);
    }
  };
  const row = (r: { k: keyof Prefs; title: string; text: string; icon: string; tone?: string }) => (
    <div className="adm-check-row" key={r.k}>
      <span className={`thumb ${r.tone || "tone-brand"}`}>
        <Icon name={r.icon} size={18} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <b id={`pref-${r.k}`}>{r.title}</b>
        <p className="small muted">{r.text}</p>
      </div>
      <button type="button" role="switch" aria-checked={!!data?.[r.k]} aria-labelledby={`pref-${r.k}`} className={`switch${data?.[r.k] ? " on" : ""}`} onClick={() => flip(r.k)} disabled={!data || saving === r.k} />
    </div>
  );
  if (error && !data) return <div className="card"><FarmErrorState error={error} onRetry={reload} /></div>;
  if (!data) return <div className="card"><SkeletonRows rows={5} cols={2} /></div>;
  return (
    <div className="adm-set-grid">
      <div className="card adm-set">
        <div className="card-h">
          <div>
            <h3>What to tell you about</h3>
            <p>Rule-based checks on your herd, never a diagnosis. Turning one off also stops it in the app.</p>
          </div>
        </div>
        <div className="card-b">{RULES.map(row)}</div>
      </div>
      <div className="card adm-set">
        <div className="card-h">
          <div>
            <h3>Where to send them</h3>
            <p>Alerts always appear on the bell here</p>
          </div>
        </div>
        <div className="card-b">{DELIVERY.map(row)}</div>
      </div>
    </div>
  );
}

type ExportList = { datasets: { name: string; title: string; category: string }[]; formats: string[] };

function YourData() {
  const { ctx } = useFarm();
  const { data, error, reload } = useApi<ExportList>("me/export");
  return (
    <div className="adm-set-grid">
      <div className="card adm-set">
        <div className="card-h">
          <div>
            <h3>Download your records</h3>
            <p>Your own data only, as Excel, PDF or CSV. Keep the files somewhere safe.</p>
          </div>
        </div>
        <div className="card-b">
          {error && !data ? (
            <FarmErrorState error={error} onRetry={reload} />
          ) : !data ? (
            <SkeletonRows rows={4} cols={2} />
          ) : (
            data.datasets.map((d) => (
              <div className="adm-check-row" key={d.name}>
                <span className="thumb tone-brand">
                  <Icon name="file" size={18} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{d.title}</b>
                </div>
                <ExportMenu path={`me/export/${d.name}/`} noun={d.title.toLowerCase()} personal label="Download" />
              </div>
            ))
          )}
        </div>
      </div>
      <div className="adm-set-col">
        {ctx.farms.length > 0 && (
          <div className="card adm-set">
            <div className="card-h">
              <div>
                <h3>Farm reports</h3>
                <p>One file per farm: cows, milk, health and fences together</p>
              </div>
            </div>
            <div className="card-b">
              {ctx.farms.map((f) => (
                <div className="adm-check-row" key={f.id}>
                  <span className="thumb tone-herd">
                    <Icon name="farm" size={18} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b>{f.name}</b>
                    <p className="small muted">{f.location}</p>
                  </div>
                  <ExportMenu path={`me/farms/${f.id}/report/`} noun={`${f.name} report`} personal label="Report" />
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="card adm-set">
          <div className="card-b">
            <div className="adm-check-row">
              <span className="thumb tone-neutral">
                <Icon name="history" size={18} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>Activity on your account</b>
                <p className="small muted">Sign-ins, changes and exports, with the device and time.</p>
              </div>
              <Link className="btn btn-secondary btn-sm" href="/farm/activity">
                Open
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const TABS = [
  ["profile", "Profile"],
  ["security", "Password & devices"],
  ["alerts", "Alerts"],
  ["data", "Your data"],
] as const;

export function SettingsPage() {
  const url = useUrlState();
  const raw = url.get("tab");
  const tab = TABS.some(([k]) => k === raw) ? raw : "profile";
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [tab]);
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Settings</h1>
          <p className="muted">Your profile, sign-in, alerts and data</p>
        </div>
      </div>
      <div className="tabs frm-settabs" role="tablist" aria-label="Settings sections" style={{ padding: 0 }}>
        {TABS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`tab${tab === k ? " is-active" : ""}`} onClick={() => url.set({ tab: k === "profile" ? null : k })}>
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
        <div className="adm-set-grid">
          <Password />
          <Devices />
        </div>
      ) : tab === "alerts" ? (
        <AlertPrefs />
      ) : (
        <YourData />
      )}
    </>
  );
}
