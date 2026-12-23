"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ApiError, signup } from "@/lib/api/auth";
import { existingSessionTarget } from "@/lib/session";
import { password, PASSWORD_HINT, strength, STRENGTH_LABEL, username } from "@/lib/validation";
import { Icon } from "../Icon";
import Field from "./Field";
import { tk } from "@/lib/i18n";
import { useHref, useLang, useT } from "@/lib/i18n/client";

// const name = (max: number) => z.string().trim().min(1, "Enter your name").max(max, `Use ${max} characters or fewer`).regex(/^[A-Za-z\s]+$/, "Use letters only");
// Names are Latin letters only (the server's rule); the message says so in Urdu. Keys: "Use 20 …" and "Use 15 …".
const name = (max: 20 | 15) => z.string().trim().min(1, tk("Enter your name")).max(max, max === 20 ? tk("Use 20 characters or fewer") : tk("Use 15 characters or fewer")).regex(/^[A-Za-z\s]+$/, tk("Use letters only"));

const schema = z
  .object({
    first_name: name(20),
    last_name: name(15),
    email: z.string().trim().email(tk("Enter a valid email, like name@example.com")),
    // contact_no: z.string().trim().regex(/^\d{10,11}$/, tk("Enter a 10 or 11 digit phone number, like 03001234567")),
    // A Pakistani mobile: 03XXXXXXXXX, 3XXXXXXXXX, +923XXXXXXXXX or 923XXXXXXXXX (spaces and dashes allowed).
    contact_no: z.string().trim().refine((v) => /^(?:0?3\d{9}|\+?923\d{9})$/.test(v.replace(/[\s()-]/g, "")), tk("Enter a 10 or 11 digit phone number, like 03001234567")),
    username,
    password,
    confirm_password: z.string(),
    // Zod 3 form, replaced for Zod 4 (errorMap became error):
    // terms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms to continue" }) }),
    terms: z.literal(true, { error: tk("Please accept the terms to continue") }),
  })
  .refine((v) => v.password === v.confirm_password, { path: ["confirm_password"], message: tk("Passwords don’t match") });
type Form = z.input<typeof schema>;

// Web sign up is farmer-only: shop owners and customers sign up in the mobile app.
// The old role picker is kept here, switched off, in case it is needed again.
// type Role = "Farmer" | "Shop owner" | "Customer";
// const ROLES: [Role, string, string][] = [["Farmer", "Herd, health, fences", "cow"], ["Shop owner", "Sell dairy products", "store"], ["Customer", "Buy from nearby shops", "cart"]];

export default function SignupForm({ paid = false }: { paid?: boolean }) {
  const t = useT();
  const lang = useLang();
  const href = useHref();
  const router = useRouter();
  // const [role, setRole] = useState<Role>("Farmer");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState, watch } = useForm<Form>({ resolver: zodResolver(schema), mode: "onTouched" });
  const pw = watch("password") || "";
  const sc = strength(pw);

  useEffect(() => {
    const target = existingSessionTarget();
    if (target) router.replace(target);
  }, [router]);

  const onSubmit = async (f: Form) => {
    setError(null);
    try {
      await signup({ username: f.username.trim(), first_name: f.first_name.trim(), last_name: f.last_name.trim(), contact_no: f.contact_no.trim(), email: f.email.trim(), password: f.password, confirm_password: f.confirm_password }, lang);
      setDone(true); // nothing about the new account is kept in the browser
    } catch (e) {
      const st = e instanceof ApiError ? e.status : 0;
      // setError(st === 400 || st === 409 ? t("That username or email is already registered. Try another, or sign in.") : t((e as Error).message));
      const code = e instanceof ApiError ? e.code : undefined;
      const said = e instanceof ApiError ? e.serverMessage ?? (e.fields ? Object.values(e.fields)[0] : undefined) : undefined;
      if (code === "username_taken" || code === "email_taken" || st === 409) setError(t("That username or email is already registered. Try another, or sign in."));
      else if (st === 400 && said) setError(said); // the server's own words, in the page's language
      else setError(t((e as Error).message));
    }
  };

  if (done)
    return (
      <div className="auth-stack">
        <div className="empty">
          <span className="ill"><Icon name="check" size={28} /></span>
          <h1 className="auth-h">{t("Account created")}</h1>
          <p>{t("Welcome to CowSync. Sign in to create your first farm.")}</p>
        </div>
        <Link className="btn btn-primary btn-lg btn-block" href={href("/login")}>{t("Sign in")}</Link>
      </div>
    );

  const e = formState.errors;
  return (
    <form className="auth-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="auth-head">
        {/* Chip repeated the heading, switched off:
        <span className="auth-for"><span className="thumb th32"><Icon name="cow" size={16} /></span>Farmer account</span> */}
        <h1 className="auth-h">{t("Create your farmer account")}</h1>
        <p className="muted">{t("Manage farms, cows, collars and milk records on the web and in the app.")}</p>
      </div>
      {paid && <div className="alert alert-ok" role="status"><Icon name="check" size={18} /><div><b>{t("Payment received")}</b><p>{t("Create your farm account below. Use the same email you paid with so we can link your plan.")}</p></div></div>}
      <p className="auth-app"><Icon name="phone2" size={16} /><span>{t("Shop owner or customer? Sign up in the CowSync mobile app.")}</span></p>
      {/* Old role picker, switched off (web sign up is farmer-only):
      <div className="roles" role="radiogroup" aria-label="Account type">
        {ROLES.map(([r, d, i]) => (
          <button key={r} type="button" role="radio" aria-checked={role === r} className={`card role${role === r ? " on" : ""}`} onClick={() => setRole(r)}>
            <span className="thumb th32"><Icon name={i} size={16} /></span>
            <b>{r}</b>
            <span className="small muted">{d}</span>
          </button>
        ))}
      </div>
      {role !== "Farmer" ? (
        <div className="alert alert-info">
          <Icon name="phone2" size={18} />
          <div>
            <b>{role} accounts are created in the mobile app</b>
            <p>Download CowSync for Android or iOS to continue. Your login then works everywhere.</p>
          </div>
        </div>
      ) : ( */}
        <>
          {error && (
            <div className="alert alert-bad" role="alert"><Icon name="alert" size={18} /><div><b>{t("We couldn’t create the account")}</b><p>{error}</p></div></div>
          )}
          <div className="form-grid">
            {/* Names, email, phone, username and password are typed in Latin letters and digits: left to right in both languages. */}
            <Field label={t("First name")} autoComplete="given-name" dir="ltr" error={e.first_name?.message} {...register("first_name")} />
            <Field label={t("Last name")} autoComplete="family-name" dir="ltr" error={e.last_name?.message} {...register("last_name")} />
            <Field className="full" label={t("Email")} icon="mail" type="email" autoComplete="email" placeholder="name@example.com" dir="ltr" hint={tk("We send password reset codes here.")} error={e.email?.message} {...register("email")} />
            <Field className="full" label={t("Phone number")} icon="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="03001234567" dir="ltr" error={e.contact_no?.message} {...register("contact_no")} />
            <Field className="full" label={t("Username")} icon="users" autoComplete="username" placeholder={t("e.g. ali_raza")} dir="ltr" error={e.username?.message} {...register("username")} />
          </div>
          <Field label={t("Password")} icon="lock" secret autoComplete="new-password" dir="ltr" error={e.password?.message} {...register("password")} />
          <div className="meter-wrap">
            <div className="meter" aria-hidden="true">
              {[1, 2, 3, 4].map((k) => <span key={k} className={sc >= k ? (sc < 3 ? `on${Math.min(k, 2)}` : "on3") : ""} />)}
            </div>
            <span className="hint">{t("Strength:")} <b>{t(STRENGTH_LABEL[sc])}</b> · {t(PASSWORD_HINT)}</span>
          </div>
          <Field label={t("Confirm password")} icon="lock" secret autoComplete="new-password" dir="ltr" error={e.confirm_password?.message} {...register("confirm_password")} />
          <div>
            <label className="check">
              <input type="checkbox" aria-invalid={!!e.terms} {...register("terms")} />
              {/* <span>I agree to the <Link href="/terms" target="_blank">Terms of use</Link> and <Link href="/privacy" target="_blank">Privacy policy</Link>, including how CowSync stores farm and location data.</span> */}
              {(() => {
                // The two links go into their slots in the translated sentence: word order differs in Urdu.
                const parts = t("I agree to the {terms} and {privacy}, including how CowSync stores farm and location data.").split(/(\{terms\}|\{privacy\})/);
                return (
                  <span>
                    {parts.map((p, i) =>
                      p === "{terms}" ? <Link key={i} href={href("/terms")} target="_blank">{t("Terms of use")}</Link>
                      : p === "{privacy}" ? <Link key={i} href={href("/privacy")} target="_blank">{t("Privacy policy")}</Link>
                      : p)}
                  </span>
                );
              })()}
            </label>
            {e.terms && <span className="err" role="alert"><Icon name="alert" size={14} />{t(e.terms.message || "")}</span>}
          </div>
          <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={formState.isSubmitting} aria-busy={formState.isSubmitting}>
            {formState.isSubmitting ? t("Creating your account…") : t("Create account")}
          </button>
        </>
      {/* ) } end of the switched-off role picker */}
      <p className="muted auth-center">{t("Already have an account?")} <Link className="auth-link" href={href("/login")}>{t("Sign in")}</Link></p>
    </form>
  );
}
