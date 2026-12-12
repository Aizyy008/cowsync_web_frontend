"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
// The old reset (email lookup, OTP returned to the browser, password in the URL) is replaced by the v1 flow:
// import { ApiError, emailForUsername, maskEmail, sendResetCode, setNewPassword, verifyResetCode } from "@/lib/api/auth";
import { resetConfirm, resetRequest, resetVerify } from "@/lib/api/webauth";
import { password, PASSWORD_HINT, strength, STRENGTH_LABEL, username } from "@/lib/validation";
import { Icon } from "../Icon";
import Field from "./Field";

const RESEND_AFTER = 30;
const userSchema = z.object({ username });
const codeSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/, "Enter the 6 digits from the email") });
const pwSchema = z.object({ password, confirm: z.string() }).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don’t match" });

type Step = "user" | "code" | "new" | "done";

export default function ForgotForm() {
  const [step, setStep] = useState<Step>("user");
  const [user, setUser] = useState("");
  // const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), [step]);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const fUser = useForm<z.infer<typeof userSchema>>({ resolver: zodResolver(userSchema) });
  const fCode = useForm<z.infer<typeof codeSchema>>({ resolver: zodResolver(codeSchema) });
  const fPw = useForm<z.infer<typeof pwSchema>>({ resolver: zodResolver(pwSchema), mode: "onTouched" });
  const pw = fPw.watch("password") || "";
  const sc = strength(pw);

  const fail = (e: unknown) => setError((e as Error).message || "That didn’t work. Please try again.");

  /** The server answers the same way for every username, so nobody can probe which accounts exist. */
  const sendCode = async (u: string) => {
    setError(null);
    try {
      await resetRequest(u);
      setUser(u);
      setWait(RESEND_AFTER);
      fCode.reset();
      setStep("code");
    } catch (e) {
      fail(e);
    }
  };

  const head = (title: string, sub: React.ReactNode) => (
    <div className="auth-head">
      <h1 className="auth-h" tabIndex={-1} ref={heading}>{title}</h1>
      <p className="muted">{sub}</p>
    </div>
  );
  const err = () => (error ? <div className="alert alert-bad" role="alert"><Icon name="alert" size={18} /><div><p>{error}</p></div></div> : null);

  if (step === "user")
    return (
      <form className="auth-stack" noValidate onSubmit={fUser.handleSubmit((v) => sendCode(v.username.trim()))}>
        {head("Reset your password", "Enter your username. We’ll email a 6-digit code to the address on your account.")}
        {err()}
        <Field label="Username" icon="users" autoComplete="username" placeholder="e.g. ali_raza" error={fUser.formState.errors.username?.message} {...fUser.register("username")} />
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fUser.formState.isSubmitting}>{fUser.formState.isSubmitting ? "Sending code…" : "Send code"}</button>
        {/* Reset used to be web roles only: <span>Shop owner or customer? Reset your password in the CowSync app.</span> */}
        <p className="auth-app"><Icon name="phone2" size={16} /><span>Shop owners and customers can reset here too.</span></p>
        <Link className="btn btn-ghost btn-block" href="/login"><Icon name="left" size={16} />Back to sign in</Link>
      </form>
    );

  if (step === "code")
    return (
      <form
        className="auth-stack"
        noValidate
        onSubmit={fCode.handleSubmit(async (v) => {
          setError(null);
          try {
            setToken((await resetVerify(user, v.code.trim())).reset_token);
            setStep("new");
          } catch (e) {
            fail(e);
          }
        })}
      >
        {/* {head("Check your email", <>If <b>{user}</b> is a farm owner or admin account, a 6-digit code is on its way to the email on that account. It works for 5 minutes.</>)} */}
        {head("Check your email", <>If <b>{user}</b> has a CowSync account, a 6-digit code is on its way to the email on it. It works for 5 minutes.</>)}
        {err()}
        <Field label="Verification code" className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" error={fCode.formState.errors.code?.message} {...fCode.register("code")} />
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fCode.formState.isSubmitting}>{fCode.formState.isSubmitting ? "Checking…" : "Verify code"}</button>
        <div className="auth-row">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setError(null); setStep("user"); }}>Use a different account</button>
          <button type="button" className="btn btn-ghost btn-sm auth-link" disabled={wait > 0} onClick={() => sendCode(user)}>
            {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
          </button>
        </div>
        <div className="lockline"><Icon name="shield" size={14} />CowSync will never ask for this code by phone or WhatsApp.</div>
      </form>
    );

  if (step === "new")
    return (
      <form
        className="auth-stack"
        noValidate
        onSubmit={fPw.handleSubmit(async (v) => {
          setError(null);
          try {
            await resetConfirm(token, v.password);
            setToken("");
            setStep("done");
          } catch (e) {
            fail(e);
          }
        })}
      >
        {head("Choose a new password", `For ${user}.`)}
        {err()}
        <Field label="New password" icon="lock" secret autoComplete="new-password" error={fPw.formState.errors.password?.message} {...fPw.register("password")} />
        <div className="meter-wrap">
          <div className="meter" aria-hidden="true">
            {[1, 2, 3, 4].map((k) => <span key={k} className={sc >= k ? (sc < 3 ? `on${Math.min(k, 2)}` : "on3") : ""} />)}
          </div>
          <span className="hint">Strength: <b>{STRENGTH_LABEL[sc]}</b> · {PASSWORD_HINT}</span>
        </div>
        <Field label="Confirm password" icon="lock" secret autoComplete="new-password" error={fPw.formState.errors.confirm?.message} {...fPw.register("confirm")} />
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fPw.formState.isSubmitting}>{fPw.formState.isSubmitting ? "Updating…" : "Update password"}</button>
      </form>
    );

  return (
    <div className="auth-stack">
      <div className="empty">
        <span className="ill"><Icon name="check" size={28} /></span>
        <h1 className="auth-h" tabIndex={-1} ref={heading}>Password updated</h1>
        <p>Sign in with your new password. Any other devices using the old one are signed out.</p>
      </div>
      <Link className="btn btn-primary btn-lg btn-block" href="/login">Sign in</Link>
      <p className="auth-app"><Icon name="phone2" size={16} /><span>Shop owner or customer? Use it in the CowSync app.</span></p>
    </div>
  );
}
