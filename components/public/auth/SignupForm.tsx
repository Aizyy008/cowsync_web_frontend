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

const name = (max: number) => z.string().trim().min(1, "Enter your name").max(max, `Use ${max} characters or fewer`).regex(/^[A-Za-z\s]+$/, "Use letters only");

const schema = z
  .object({
    first_name: name(20),
    last_name: name(15),
    email: z.string().trim().email("Enter a valid email, like name@example.com"),
    contact_no: z.string().trim().regex(/^\d{10,11}$/, "Enter a 10 or 11 digit phone number, like 03001234567"),
    username,
    password,
    confirm_password: z.string(),
    // Zod 3 form, replaced for Zod 4 (errorMap became error):
    // terms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms to continue" }) }),
    terms: z.literal(true, { error: "Please accept the terms to continue" }),
  })
  .refine((v) => v.password === v.confirm_password, { path: ["confirm_password"], message: "Passwords don’t match" });
type Form = z.input<typeof schema>;

// Web sign up is farmer-only: shop owners and customers sign up in the mobile app.
// The old role picker is kept here, switched off, in case it is needed again.
// type Role = "Farmer" | "Shop owner" | "Customer";
// const ROLES: [Role, string, string][] = [["Farmer", "Herd, health, fences", "cow"], ["Shop owner", "Sell dairy products", "store"], ["Customer", "Buy from nearby shops", "cart"]];

export default function SignupForm({ paid = false }: { paid?: boolean }) {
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
      await signup({ username: f.username.trim(), first_name: f.first_name.trim(), last_name: f.last_name.trim(), contact_no: f.contact_no.trim(), email: f.email.trim(), password: f.password, confirm_password: f.confirm_password });
      setDone(true); // nothing about the new account is kept in the browser
    } catch (e) {
      const st = e instanceof ApiError ? e.status : 0;
      setError(st === 400 || st === 409 ? "That username or email is already registered. Try another, or sign in." : (e as Error).message);
    }
  };

  if (done)
    return (
      <div className="auth-stack">
        <div className="empty">
          <span className="ill"><Icon name="check" size={28} /></span>
          <h1 className="auth-h">Account created</h1>
          <p>Welcome to CowSync. Sign in to create your first farm.</p>
        </div>
        <Link className="btn btn-primary btn-lg btn-block" href="/login">Sign in</Link>
      </div>
    );

  const e = formState.errors;
  return (
    <form className="auth-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="auth-head">
        {/* Chip repeated the heading, switched off:
        <span className="auth-for"><span className="thumb th32"><Icon name="cow" size={16} /></span>Farmer account</span> */}
        <h1 className="auth-h">Create your farmer account</h1>
        <p className="muted">Manage farms, cows, collars and milk records on the web and in the app.</p>
      </div>
      {paid && <div className="alert alert-ok" role="status"><Icon name="check" size={18} /><div><b>Payment received</b><p>Create your farm account below. Use the same email you paid with so we can link your plan.</p></div></div>}
      <p className="auth-app"><Icon name="phone2" size={16} /><span>Shop owner or customer? Sign up in the CowSync mobile app.</span></p>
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
            <div className="alert alert-bad" role="alert"><Icon name="alert" size={18} /><div><b>We couldn’t create the account</b><p>{error}</p></div></div>
          )}
          <div className="form-grid">
            <Field label="First name" autoComplete="given-name" error={e.first_name?.message} {...register("first_name")} />
            <Field label="Last name" autoComplete="family-name" error={e.last_name?.message} {...register("last_name")} />
            <Field className="full" label="Email" icon="mail" type="email" autoComplete="email" placeholder="name@example.com" hint="We send password reset codes here." error={e.email?.message} {...register("email")} />
            <Field className="full" label="Phone number" icon="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="03001234567" error={e.contact_no?.message} {...register("contact_no")} />
            <Field className="full" label="Username" icon="users" autoComplete="username" placeholder="e.g. ali_raza" error={e.username?.message} {...register("username")} />
          </div>
          <Field label="Password" icon="lock" secret autoComplete="new-password" error={e.password?.message} {...register("password")} />
          <div className="meter-wrap">
            <div className="meter" aria-hidden="true">
              {[1, 2, 3, 4].map((k) => <span key={k} className={sc >= k ? (sc < 3 ? `on${Math.min(k, 2)}` : "on3") : ""} />)}
            </div>
            <span className="hint">Strength: <b>{STRENGTH_LABEL[sc]}</b> · {PASSWORD_HINT}</span>
          </div>
          <Field label="Confirm password" icon="lock" secret autoComplete="new-password" error={e.confirm_password?.message} {...register("confirm_password")} />
          <div>
            <label className="check">
              <input type="checkbox" aria-invalid={!!e.terms} {...register("terms")} />
              <span>I agree to the <Link href="/terms" target="_blank">Terms of use</Link> and <Link href="/privacy" target="_blank">Privacy policy</Link>, including how CowSync stores farm and location data.</span>
            </label>
            {e.terms && <span className="err" role="alert"><Icon name="alert" size={14} />{e.terms.message}</span>}
          </div>
          <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={formState.isSubmitting} aria-busy={formState.isSubmitting}>
            {formState.isSubmitting ? "Creating your account…" : "Create account"}
          </button>
        </>
      {/* ) } end of the switched-off role picker */}
      <p className="muted auth-center">Already have an account? <Link className="auth-link" href="/login">Sign in</Link></p>
    </form>
  );
}
