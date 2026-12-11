"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adminId, ApiError, farmerId, login } from "@/lib/api/auth";
import { existingSessionTarget, isWebRole, saveSession, WEB_ROLES } from "@/lib/session";
import { Seal, Pulse } from "@/components/brand/Loader";
import { Icon } from "../Icon";
import Field from "./Field";

const schema = z.object({
  username: z.string().trim().min(1, "Enter your username"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});
type Form = z.infer<typeof schema>;

type Screen = { kind: "form" } | { kind: "busy" } | { kind: "blocked" } | { kind: "mobile"; role: string };

/** Only same-site workspace paths are accepted as a return target. */
const safeNext = (n: string | null) => (n && /^\/(FarmOwner|Admin|Farm|Cow|IOT|IoT|Geofencing|Disease|Medicine|User|Shop|Subscription|Vet|Queries|Myblogs|Edit|Appointment|ContactVeterinary)[\w/-]*$/.test(n) ? n : null);

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [screen, setScreen] = useState<Screen>({ kind: "busy" });
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState, setFocus, resetField } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { username: "", password: "", remember: true } });

  // Already signed in: go straight to the workspace instead of flashing the form (FE-17).
  useEffect(() => {
    const target = existingSessionTarget();
    if (target) router.replace(target);
    else setScreen({ kind: "form" });
  }, [router]);

  const onSubmit = async (f: Form) => {
    setError(null);
    setScreen({ kind: "busy" });
    try {
      const d = await login(f.username.trim(), f.password);
      if (!isWebRole(d.user_role)) {
        setScreen({ kind: "mobile", role: d.user_role || "This" });
        return;
      }
      const extra: Record<string, string> = d.user_role === "Admin" ? { admin_id: String((await adminId(d.user_username)).user_id) } : { farmer_id: String((await farmerId(d.user_username)).id) };
      saveSession(d, extra, f.remember);
      router.replace(safeNext(params.get("next")) || WEB_ROLES[d.user_role]);
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      if (status === 403) {
        setScreen({ kind: "blocked" });
        return;
      }
      setScreen({ kind: "form" });
      setError(status === 0 || status >= 500 ? (e as Error).message : "Your username or password is not right. Check them and try again.");
      resetField("password");
      setTimeout(() => setFocus("password"), 0);
    }
  };

  if (screen.kind === "busy")
    return (
      <div className="auth-wait" role="status" aria-live="polite">
        <Seal dark={false} size={150} />
        <b>Signing you in…</b>
        <Pulse color="#0F7A55" />
        <span className="small muted">Checking your role and farm access</span>
      </div>
    );

  if (screen.kind === "blocked")
    return (
      <div className="auth-stack">
        <div className="empty">
          <span className="ill ill-bad"><Icon name="ban" size={28} /></span>
          <h1 className="auth-h">This account is blocked</h1>
          <p>An administrator blocked access to this account. Your farm data is kept and nothing has been deleted.</p>
        </div>
        <Link className="btn btn-primary btn-lg btn-block" href="/contact">Contact support</Link>
        <button className="btn btn-ghost btn-block" onClick={() => setScreen({ kind: "form" })}>Sign in with another account</button>
      </div>
    );

  if (screen.kind === "mobile")
    return (
      <div className="auth-stack">
        <div className="empty">
          <span className="ill"><Icon name="phone2" size={28} /></span>
          <h1 className="auth-h">Use the CowSync mobile app</h1>
          <p>{screen.role} accounts work in the CowSync app for Android and iOS. The web dashboard is for farm owners and admins.</p>
        </div>
        <button className="btn btn-secondary btn-lg btn-block" onClick={() => setScreen({ kind: "form" })}>Sign in with another account</button>
      </div>
    );

  return (
    <form className="auth-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="auth-head">
        <h1 className="auth-h">Sign in</h1>
        {/* Repeated the who-chips below, switched off:
        <p className="muted">For farm owners and CowSync admins.</p> */}
      </div>
      <ul className="auth-who" aria-label="Who signs in here">
        <li><span className="thumb th32"><Icon name="cow" size={16} /></span><span><b>Farm owner</b><span className="small muted">Farm dashboard</span></span></li>
        <li><span className="thumb th32"><Icon name="shield" size={16} /></span><span><b>Admin</b><span className="small muted">CowSync team console</span></span></li>
      </ul>
      {error && (
        <div className="alert alert-bad" role="alert">
          <Icon name="alert" size={18} />
          <div><b>Sign-in failed</b><p>{error}</p></div>
        </div>
      )}
      <Field label="Username" icon="users" autoComplete="username" placeholder="e.g. ali_raza" error={formState.errors.username?.message} {...register("username")} />
      <Field label="Password" icon="lock" secret autoComplete="current-password" error={formState.errors.password?.message} {...register("password")} />
      <div className="auth-row">
        <label className="check"><input type="checkbox" {...register("remember")} />Keep me signed in on this device</label>
        <Link className="auth-link" href="/forgot-password">Forgot password?</Link>
      </div>
      <button className="btn btn-primary btn-lg btn-block" type="submit">Sign in</button>
      <p className="auth-app"><Icon name="phone2" size={16} /><span>Shop owner or customer? Use the CowSync mobile app.</span></p>
      <p className="muted auth-center">New farm owner? <Link className="auth-link" href="/signup">Create a farmer account</Link></p>
      <p className="small muted auth-center">Need help? <Link className="auth-link" href="/contact">Contact us</Link></p>
    </form>
  );
}
