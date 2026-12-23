"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendContact, WebAuthError } from "@/lib/api/webauth";
import { Icon } from "../Icon";
import Field from "../auth/Field";
import { tk } from "@/lib/i18n";
import { useHref, useT } from "@/lib/i18n/client";

/**
 * Account deletion for people without the app (Play Store requirement). It goes to the support inbox as a
 * "My account" message; nothing is deleted from here. The team confirms with the account's own email first.
 */
const ROLES = [tk("Farmer"), tk("Shop owner"), tk("Customer")];
const schema = z.object({
  name: z.string().trim().min(2, tk("Enter your name")).max(80, tk("Use 80 characters or fewer")),
  email: z.string().trim().max(100, tk("Use 100 characters or fewer")).email(tk("Enter the email on your CowSync account")),
  username: z.string().trim().max(40, tk("Use 40 characters or fewer")),
  role: z.string().min(1, tk("Choose your account type")),
  note: z.string().trim().max(600, tk("Keep it under 600 characters")),
  sure: z.literal(true, { message: tk("Tick this to send the request") }),
});
type Form = z.input<typeof schema>;

export default function DeleteRequestForm() {
  const t = useT();
  const href = useHref();
  const [sent, setSent] = useState<{ first: string; email: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, formState, setError: setFieldError } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", username: "", role: "", note: "", sure: false as unknown as true },
  });
  const e = formState.errors;

  useEffect(() => { if (sent) doneHeading.current?.focus(); }, [sent]);

  const onSubmit = async (f: Form) => {
    setError(null);
    // The support inbox reads English, so the request is written for it in English whatever the page language.
    const message = [
      "Account deletion request from cowsync.pk/delete-account.",
      `Account type: ${f.role}`,
      `Username: ${f.username.trim() || "not given"}`,
      f.note.trim() ? `Note: ${f.note.trim()}` : "",
    ].filter(Boolean).join("\n");
    try {
      await sendContact({ name: f.name.trim(), email: f.email.trim(), topic: "My account", message, website: trap.current?.value || "" });
      setSent({ first: f.name.trim().split(/\s+/)[0], email: f.email.trim() });
    } catch (err) {
      const x = err as WebAuthError;
      if (x.status === 429) return setError(t("You’ve sent several messages in the last hour. Please wait a while before sending another."));
      const known = (["name", "email"] as const).filter((k) => x.fields?.[k]);
      known.forEach((k) => setFieldError(k, { message: x.fields[k] }));
      setError(known.length ? t("Check the highlighted fields.") : t(x.message));
    }
  };

  if (sent)
    return (
      <div className="sent">
        <span className="del-done" aria-hidden="true"><Icon name="check" size={30} /></span>
        <h2 ref={doneHeading} tabIndex={-1}>{t("Request received")}</h2>
        <p className="sent-lead">{t("Thanks, {name}. Here is what happens next.", { name: sent.first })}</p>
        <ol className="sent-steps">
          <li className="is-done"><span className="sent-dot" aria-hidden="true"><Icon name="check" size={14} /></span><div><b>{t("Received")}</b><span>{t("It’s in the CowSync support inbox.")}</span></div></li>
          <li><span className="sent-dot" aria-hidden="true">2</span><div><b>{t("We check it’s your account")}</b><span>{t("A person writes to")} <span className="sent-mail ltr">{sent.email.split("@")[0]}@<wbr />{sent.email.split("@").slice(1).join("@")}</span>{t("Reply to that email to confirm.")}</span></div></li>
          <li><span className="sent-dot" aria-hidden="true">3</span><div><b>{t("Deleted within 30 days")}</b><span>{t("Records the law makes us keep stay, without your contact details.")}</span></div></li>
        </ol>
        <div className="sent-actions">
          <Link className="btn btn-primary" href={href("/")}>{t("Back to home")}</Link>
        </div>
      </div>
    );

  return (
    <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>{t("Ask us to delete it")}</h2>
      <p className="muted del-lead">{t("No app? Send this form. Use the name and email on your CowSync account so we can find it.")}</p>
      {error && <div className="alert alert-bad" role="alert"><Icon name="alert" size={18} /><div><b>{t("Your request wasn’t sent")}</b><p>{error}</p></div></div>}
      <div className="hp" aria-hidden="true">
        <label htmlFor="d-website">{t("Leave this empty")}</label>
        <input id="d-website" ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="form-grid">
        <Field label={t("Full name")} autoComplete="name" placeholder={t("e.g. Ali Raza")} error={e.name?.message} {...register("name")} />
        <Field label={t("Email on your account")} type="email" autoComplete="email" placeholder="name@example.com" dir="ltr" error={e.email?.message} {...register("email")} />
        <Field label={t("Username (optional)")} autoComplete="username" dir="ltr" error={e.username?.message} {...register("username")} />
        <div className="field">
          <label className="label" htmlFor="d-role">{t("Account type")}</label>
          <select id="d-role" className={`select${e.role ? " is-invalid" : ""}`} aria-invalid={!!e.role} aria-describedby={e.role ? "d-role-err" : undefined} {...register("role")}>
            <option value="">{t("Choose one")}</option>
            {ROLES.map((x) => <option key={x} value={x}>{t(x)}</option>)}
          </select>
          {e.role && <span className="err" id="d-role-err" role="alert"><Icon name="alert" size={14} />{t(e.role.message || "")}</span>}
        </div>
        <div className="field full">
          <label className="label" htmlFor="d-note">{t("Anything we should know? (optional)")}</label>
          <textarea id="d-note" rows={3} className={`textarea${e.note ? " is-invalid" : ""}`} aria-invalid={!!e.note} aria-describedby={e.note ? "d-note-err" : undefined} {...register("note")} />
          {e.note && <span className="err" id="d-note-err" role="alert"><Icon name="alert" size={14} />{t(e.note.message || "")}</span>}
        </div>
      </div>
      <div>
        <label className="check">
          <input type="checkbox" aria-invalid={!!e.sure} aria-describedby={e.sure ? "d-sure-err" : undefined} {...register("sure")} />
          <span>{t("I understand my account and its data can’t be brought back once deleted.")}</span>
        </label>
        {e.sure && <span className="err" id="d-sure-err" role="alert"><Icon name="alert" size={14} />{t(e.sure.message || "")}</span>}
      </div>
      <div className="lockline"><Icon name="lock" size={14} />{t("Never send your password. We will never ask for it.")}</div>
      <button className="btn btn-danger btn-lg self-start" type="submit" disabled={formState.isSubmitting} aria-busy={formState.isSubmitting}>
        <Icon name="trash" size={16} />{formState.isSubmitting ? t("Sending…") : t("Send deletion request")}
      </button>
    </form>
  );
}
