"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
// import { ApiError, farmerId, login } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/auth";
import { webLogin, WebAuthError } from "@/lib/api/webauth";
// import { existingSessionTarget, saveSession, WEB_ROLES } from "@/lib/session";
import { existingSessionTarget, WEB_ROLES } from "@/lib/session";
import { Seal, Pulse } from "@/components/brand/Loader";
import { Icon } from "../Icon";
import Field from "./Field";
import { tk } from "@/lib/i18n";
import { useHref, useT } from "@/lib/i18n/client";

const schema = z.object({
  username: z.string().trim().min(1, tk("Enter your username")),
  password: z.string().min(1, tk("Enter your password")),
  remember: z.boolean(),
});
type Form = z.infer<typeof schema>;

type Screen = { kind: "form" } | { kind: "busy"; note?: string } | { kind: "blocked" } | { kind: "mobile"; role: string };

/** Only same-site workspace paths are accepted as a return target. */
// const safeNext = (n: string | null) => (n && /^\/(FarmOwner|Farm|Cow|IOT|IoT|Geofencing|Disease|Edit|Appointment|ContactVeterinary)[\w/-]*$/.test(n) ? n : null);
/** Farmer workspace return targets: /farm and its pages only, with a simple query string. */
const safeNext = (n: string | null) => (n && /^\/farm(\/[\w-]+)*\/?(\?[\w=&%.-]*)?$/.test(n) ? n : null);
/** Admin console return targets: /admin and its pages only, with a simple query string. */
const safeAdminNext = (n: string | null) => (n && /^\/admin(\/[\w-]+)*\/?(\?[\w=&%.-]*)?$/.test(n) ? n : null);

export default function LoginForm() {
  const t = useT();
  const href = useHref();
  const router = useRouter();
  const params = useSearchParams();
  const [screen, setScreen] = useState<Screen>({ kind: "busy" });
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState, setFocus, resetField } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { username: "", password: "", remember: true } });

  // After 8 s of waiting (cold API host), say why instead of looking stuck.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (screen.kind !== "busy") return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(timer);
  }, [screen]);

  const ended = params.get("expired") === "1" ? "expired" : params.get("denied") === "1" ? "denied" : null;

  // Already signed in: go straight to the workspace instead of flashing the form (FE-17).
  // Not after a session just ended, so a stale hint can never bounce the user back and forth.
  useEffect(() => {
    if (params.get("blocked") === "1") return setScreen({ kind: "blocked" }); // blocked while signed in
    const target = ended ? null : existingSessionTarget();
    if (target) router.replace(target);
    else setScreen({ kind: "form" });
  }, [router, ended, params]);

  const onSubmit = async (f: Form) => {
    setError(null);
    setScreen({ kind: "busy" });
    const username = f.username.trim();
    try {
      // 1. Secure session for the web (httpOnly cookies). Shop owners, customers and blocked accounts stop here.
      const { user } = await webLogin(username, f.password, f.remember);
      if (user.role === "Admin") {
        setScreen({ kind: "busy", note: tk("Opening the admin console") });
        // Full page load: fresh cookies reach the middleware and no cached redirect can keep us on this page.
        window.location.assign(safeAdminNext(params.get("next")) || WEB_ROLES.Admin);
        return;
      }
      if (user.role !== "Farmer") {
        setScreen({ kind: "mobile", role: user.role || tk("This") });
        return;
      }
      // 2. Farmers: the farm workspace (/farm) uses the same cookie session.
      setScreen({ kind: "busy", note: tk("Loading your farm workspace") });
      // Every farmer page now lives under /farm on the cookie session, so the old localStorage session
      // (a second sign-in against the legacy route) is no longer written.
      // try {
      //   const d = await login(username, f.password);
      //   saveSession(d, { farmer_id: String((await farmerId(d.user_username)).id) }, f.remember);
      // } catch {}
      window.location.assign(safeNext(params.get("next")) || WEB_ROLES.Farmer);
    } catch (e) {
      if (e instanceof WebAuthError && e.code === "account_blocked") return setScreen({ kind: "blocked" });
      if (e instanceof WebAuthError && e.code === "use_mobile_app") return setScreen({ kind: "mobile", role: tk("Shop owner and customer") });
      const status = e instanceof WebAuthError || e instanceof ApiError ? e.status : 0;
      if (status === 403) return setScreen({ kind: "blocked" });
      setScreen({ kind: "form" });
      setError(status === 401 ? t("Your username or password is not right. Check them and try again.") : t((e as Error).message || "Something went wrong. Please try again."));
      resetField("password");
      setTimeout(() => setFocus("password"), 0);
    }
  };

  if (screen.kind === "busy")
    return (
      <div className="auth-wait" role="status" aria-live="polite">
        <Seal dark={false} size={150} />
        <b>{t("Signing you in…")}</b>
        <Pulse color="#0F7A55" />
        {/* <span className="small muted">Checking your role and farm access</span>  same text for every role */}
        <span className="small muted">{t(screen.note || "Checking your account")}</span>
        {slow && <span className="small muted">{t("The server is waking up. The first sign-in can take up to a minute.")}</span>}
      </div>
    );

  if (screen.kind === "blocked")
    return (
      <div className="auth-stack">
        <div className="empty">
          <span className="ill ill-bad"><Icon name="ban" size={28} /></span>
          <h1 className="auth-h">{t("This account is blocked")}</h1>
          <p>{t("An administrator blocked access to this account. Its data is kept and nothing has been deleted.")}</p>
        </div>
        <Link className="btn btn-primary btn-lg btn-block" href={href("/contact")}>{t("Contact support")}</Link>
        <button className="btn btn-ghost btn-block" onClick={() => setScreen({ kind: "form" })}>{t("Sign in with another account")}</button>
      </div>
    );

  if (screen.kind === "mobile")
    return (
      <div className="auth-stack">
        <div className="empty">
          <span className="ill"><Icon name="phone2" size={28} /></span>
          <h1 className="auth-h">{t("Use the CowSync mobile app")}</h1>
          <p>{t("{role} accounts work in the CowSync app for Android and iOS. The web dashboard is for farm owners and admins.", { role: t(screen.role) })}</p>
        </div>
        <button className="btn btn-secondary btn-lg btn-block" onClick={() => setScreen({ kind: "form" })}>{t("Sign in with another account")}</button>
      </div>
    );

  return (
    <form className="auth-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="auth-head">
        <h1 className="auth-h">{t("Sign in")}</h1>
        {/* Repeated the who-chips below, switched off:
        <p className="muted">For farm owners and CowSync admins.</p> */}
      </div>
      <ul className="auth-who" aria-label={t("Who signs in here")}>
        <li><span className="thumb th32"><Icon name="cow" size={16} /></span><span><b>{t("Farm owner")}</b><span className="small muted">{t("Farm dashboard")}</span></span></li>
        <li><span className="thumb th32"><Icon name="shield" size={16} /></span><span><b>{t("Admin")}</b><span className="small muted">{t("CowSync team console")}</span></span></li>
      </ul>
      {ended && !error && (
        <div className="alert alert-info" role="status">
          <Icon name="info" size={18} />
          <div>
            <b>{ended === "expired" ? t("You were signed out") : t("No admin access")}</b>
            <p>{ended === "expired" ? t("Your session ended. Sign in again to carry on where you left off.") : t("That account can't open the admin console. Sign in with an admin account.")}</p>
          </div>
        </div>
      )}
      {error && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div><b>{t("Sign-in failed")}</b><p>{error}</p></div>
        </div>
      )}
      {/* Usernames and passwords are typed left to right, in Latin letters, in both languages. */}
      <Field label={t("Username")} icon="users" autoComplete="username" placeholder={t("e.g. ali_raza")} dir="ltr" error={formState.errors.username?.message} {...register("username")} />
      <Field label={t("Password")} icon="lock" secret autoComplete="current-password" dir="ltr" error={formState.errors.password?.message} {...register("password")} />
      <div className="auth-row">
        <label className="check"><input type="checkbox" {...register("remember")} />{t("Keep me signed in on this device")}</label>
        <Link className="auth-link" href={href("/forgot-password")}>{t("Forgot password?")}</Link>
      </div>
      <button className="btn btn-primary btn-lg btn-block" type="submit">{t("Sign in")}</button>
      <p className="auth-app"><Icon name="phone2" size={16} /><span>{t("Shop owner or customer? Use the CowSync mobile app.")}</span></p>
      <p className="muted auth-center">{t("New farm owner?")} <Link className="auth-link" href={href("/signup")}>{t("Create a farmer account")}</Link></p>
      <p className="small muted auth-center">{t("Need help?")} <Link className="auth-link" href={href("/contact")}>{t("Contact us")}</Link></p>
    </form>
  );
}
