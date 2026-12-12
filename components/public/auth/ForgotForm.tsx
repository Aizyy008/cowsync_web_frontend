"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
// The old reset (email lookup, OTP returned to the browser, password in the URL) is replaced by the v1 flow:
// import { ApiError, emailForUsername, maskEmail, sendResetCode, setNewPassword, verifyResetCode } from "@/lib/api/auth";
import { resetConfirm, resetRequest, resetVerify, WebAuthError } from "@/lib/api/webauth";
import { password, PASSWORD_HINT, strength, STRENGTH_LABEL, username } from "@/lib/validation";
import { Icon } from "../Icon";
import Field from "./Field";

const RESEND_AFTER = 30;
/** How long the first busy label shows before the next one (the server looks up the account, then emails). */
const STAGE_MS = 900;
const userSchema = z.object({ username });
const codeSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/, "Enter the 6 digits from the email") });
const pwSchema = z.object({ password, confirm: z.string() }).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don’t match" });

type Step = "user" | "code" | "new" | "done";

/**
 * Spinner plus a label that moves through the stages of one request, e.g. checking the account,
 * then sending the code. Mounted only while busy, so it starts from the first stage every time.
 * The labels say the same for every username, so they never reveal whether an account exists.
 */
function Busy({ stages }: { stages: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= stages.length - 1) return;
    const t = setTimeout(() => setI(i + 1), STAGE_MS);
    return () => clearTimeout(t);
  }, [i, stages.length]);
  return (
    <span className="btn-busy">
      <span className="spin" aria-hidden="true" />
      <span key={i} className="btn-stage">{stages[i]}</span>
    </span>
  );
}

export default function ForgotForm() {
  const [step, setStep] = useState<Step>("user");
  const [user, setUser] = useState("");
  // const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const [resending, setResending] = useState(false);

  // useEffect(() => heading.current?.focus(), [step]);
  // Not on first mount: the form now mounts hidden behind sign in, and AuthSwitch moves focus when it slides in.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    heading.current?.focus();
  }, [step]);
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

  // /** The server answers the same way for every username, so nobody can probe which accounts exist. */
  /** The server now says when there is no account (owner's call), so only real accounts reach the code step.
   *  That answer shows under the username field; other errors (offline, too many tries) show in the alert. */
  const sendCode = async (u: string) => {
    setError(null);
    try {
      await resetRequest(u);
      setUser(u);
      setWait(RESEND_AFTER);
      fCode.reset();
      setStep("code");
    } catch (e) {
      const field = e instanceof WebAuthError ? e.fields.username : undefined;
      if (field && step === "user") fUser.setError("username", { message: field }, { shouldFocus: true });
      else fail(e);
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
      // Each step has its own key so React gives it fresh inputs (the code box used to keep the typed username).
      <form key="user" className="auth-stack" noValidate onSubmit={fUser.handleSubmit((v) => sendCode(v.username.trim()))}>
        {head("Reset your password", "Enter your username. We’ll email a 6-digit code to the address on your account.")}
        {err()}
        <Field label="Username" icon="users" autoComplete="username" placeholder="e.g. ali_raza" error={fUser.formState.errors.username?.message} {...fUser.register("username")} />
        {/* <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fUser.formState.isSubmitting}>{fUser.formState.isSubmitting ? "Sending code…" : "Send code"}</button> */}
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fUser.formState.isSubmitting} aria-busy={fUser.formState.isSubmitting} aria-live="polite">
          {fUser.formState.isSubmitting ? <Busy stages={["Checking your account…", "Sending your code…"]} /> : "Send code"}
        </button>
        {/* Reset used to be web roles only: <span>Shop owner or customer? Reset your password in the CowSync app.</span> */}
        <p className="auth-app"><Icon name="phone2" size={16} /><span>Shop owners and customers can reset here too.</span></p>
        <Link className="btn btn-ghost btn-block" href="/login"><Icon name="left" size={16} />Back to sign in</Link>
      </form>
    );

  if (step === "code")
    return (
      <form
        key="code"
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
        {/* {head("Check your email", <>If <b>{user}</b> has a CowSync account, a 6-digit code is on its way to the email on it. It works for 5 minutes.</>)} */}
        {head("Check your email", <>We’ve emailed a 6-digit code to the address on <b>{user}</b>’s account. It works for 5 minutes.</>)}
        {err()}
        <Field label="Verification code" className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" error={fCode.formState.errors.code?.message} {...fCode.register("code")} />
        {/* <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fCode.formState.isSubmitting}>{fCode.formState.isSubmitting ? "Checking…" : "Verify code"}</button> */}
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fCode.formState.isSubmitting || resending} aria-busy={fCode.formState.isSubmitting} aria-live="polite">
          {fCode.formState.isSubmitting ? <Busy stages={["Checking your code…"]} /> : "Verify code"}
        </button>
        <div className="auth-row">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setError(null); setStep("user"); }}>Use a different account</button>
          {/* <button type="button" className="btn btn-ghost btn-sm auth-link" disabled={wait > 0} onClick={() => sendCode(user)}>
            {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
          </button> */}
          <button
            type="button"
            className="btn btn-ghost btn-sm auth-link"
            disabled={wait > 0 || resending}
            aria-busy={resending}
            aria-live="polite"
            onClick={async () => {
              setResending(true);
              await sendCode(user);
              setResending(false);
            }}
          >
            {resending ? <Busy stages={["Sending a new code…"]} /> : wait > 0 ? `Resend in ${wait}s` : "Resend code"}
          </button>
        </div>
        <div className="lockline"><Icon name="shield" size={14} />CowSync will never ask for this code by phone or WhatsApp.</div>
      </form>
    );

  if (step === "new")
    return (
      <form
        key="new"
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
        {/* <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fPw.formState.isSubmitting}>{fPw.formState.isSubmitting ? "Updating…" : "Update password"}</button> */}
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={fPw.formState.isSubmitting} aria-busy={fPw.formState.isSubmitting} aria-live="polite">
          {fPw.formState.isSubmitting ? <Busy stages={["Updating your password…"]} /> : "Update password"}
        </button>
      </form>
    );

  return (
    <div key="done" className="auth-stack">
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
