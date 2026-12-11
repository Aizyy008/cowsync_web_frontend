"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
// import { sendQuery } from "@/lib/api/auth";
import { sendContact, WebAuthError } from "@/lib/api/webauth";
import { Icon } from "../Icon";
import Field from "../auth/Field";

// Loaded only after a successful send, so the animation never weighs on the contact page itself.
const MessageSentAnimation = dynamic(() => import("./MessageSentAnimation"), { ssr: false, loading: () => <span className="sent-anim" /> });

const TOPICS = ["Collars and devices", "Pricing and plans", "My account", "Report a problem", "Book a farm visit"];
const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Use 80 characters or fewer"),
  email: z.string().trim().max(100, "Use 100 characters or fewer").email("Enter a valid email so we can reply"),
  topic: z.string().min(1, "Choose a topic"),
  message: z.string().trim().min(10, "Write a short message (10 characters or more)").max(900, "Keep it under 900 characters"),
});
type Form = z.infer<typeof schema>;

export default function ContactForm({ preset }: { preset?: { topic: string; message: string } }) {
  // const [sent, setSent] = useState(false);
  const [sent, setSent] = useState<{ first: string; email: string; topic: string } | null>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<string | null>(null);
  const trap = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, formState, reset, watch, setError: setFieldError } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", topic: preset?.topic || "", message: preset?.message || "" } });
  const e = formState.errors;
  const len = (watch("message") || "").length;

  // Move focus to the confirmation so keyboard and screen-reader users land on it.
  useEffect(() => { if (sent) doneHeading.current?.focus(); }, [sent]);

  const onSubmit = async (f: Form) => {
    setError(null);
    try {
      // The API stores name, email and message; the topic is kept as the first line of the message.
      // await sendQuery(f.name.trim(), f.email.trim(), `[${f.topic}] ${f.message.trim()}`);
      await sendContact({ name: f.name.trim(), email: f.email.trim(), topic: f.topic, message: f.message.trim(), website: trap.current?.value || "" });
      setSent({ first: f.name.trim().split(/\s+/)[0], email: f.email.trim(), topic: f.topic });
    } catch (err) {
      const x = err as WebAuthError;
      if (x.status === 429) return setError("You’ve sent several messages in the last hour. Please wait a while before sending another.");
      const known = (["name", "email", "topic", "message"] as const).filter((k) => x.fields?.[k]);
      known.forEach((k) => setFieldError(k, { message: x.fields[k] }));
      setError(known.length ? "Check the highlighted fields." : x.message);
    }
  };

  // Previous confirmation (kept for reference):
  // if (sent)
  //   return (
  //     <div className="empty contact-done" role="status">
  //       <span className="ill"><Icon name="check" size={28} /></span>
  //       <h2>Message sent</h2>
  //       <p>Thanks, we’ll reply to your email within one working day.</p>
  //       <div className="actions">
  //         <button className="btn btn-secondary" onClick={() => { reset({ name: watch("name"), email: watch("email"), topic: "", message: "" }); setSent(false); }}>Send another</button>
  //         <Link className="btn btn-primary" href="/">Back to home</Link>
  //       </div>
  //     </div>
  //   );
  if (sent)
    return (
      <div className="sent">
        <div className="sent-art" aria-hidden="true">
          <MessageSentAnimation />
        </div>
        <h2 ref={doneHeading} tabIndex={-1}>Message sent</h2>
        <p className="sent-lead">Thanks, {sent.first}. We have your message about <b>{sent.topic.toLowerCase()}</b>.</p>
        <ol className="sent-steps">
          <li className="is-done"><span className="sent-dot" aria-hidden="true"><Icon name="check" size={14} /></span><div><b>Received</b><span>It’s in the CowSync support inbox.</span></div></li>
          <li><span className="sent-dot" aria-hidden="true">2</span><div><b>Read by our team</b><span>A person, not a bot, looks at it.</span></div></li>
          <li><span className="sent-dot" aria-hidden="true">3</span><div><b>Answered by email</b><span>Sent to <span className="sent-mail">{sent.email.split("@")[0]}@<wbr />{sent.email.split("@").slice(1).join("@")}</span>Check spam if you don’t see it.</span></div></li>
        </ol>
        <div className="sent-actions">
          <button className="btn btn-secondary" onClick={() => { reset({ name: watch("name"), email: watch("email"), topic: "", message: "" }); setSent(null); }}>Send another</button>
          <Link className="btn btn-primary" href="/">Back to home</Link>
        </div>
      </div>
    );

  return (
    <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Send a message</h2>
      {error && <div className="alert alert-bad" role="alert"><Icon name="alert" size={18} /><div><b>Your message wasn’t sent</b><p>{error}</p></div></div>}
      <div className="hp" aria-hidden="true">
        <label htmlFor="c-website">Leave this empty</label>
        <input id="c-website" ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="form-grid">
        <Field label="Full name" autoComplete="name" placeholder="e.g. Ali Raza" error={e.name?.message} {...register("name")} />
        <Field label="Email" type="email" autoComplete="email" placeholder="name@example.com" error={e.email?.message} {...register("email")} />
        <div className="field full">
          <label className="label" htmlFor="c-topic">Topic</label>
          <select id="c-topic" className={`select${e.topic ? " is-invalid" : ""}`} aria-invalid={!!e.topic} aria-describedby={e.topic ? "c-topic-err" : undefined} {...register("topic")}>
            <option value="">Choose a topic</option>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
          {e.topic && <span className="err" id="c-topic-err" role="alert"><Icon name="alert" size={14} />{e.topic.message}</span>}
        </div>
        <div className="field full">
          <label className="label" htmlFor="c-msg">Message</label>
          <textarea id="c-msg" rows={6} className={`textarea${e.message ? " is-invalid" : ""}`} placeholder="Tell us what you need" aria-invalid={!!e.message} aria-describedby={`c-msg-count${e.message ? " c-msg-err" : ""}`} {...register("message")} />
          <div className="msg-foot">
            {e.message ? <span className="err" id="c-msg-err" role="alert"><Icon name="alert" size={14} />{e.message.message}</span> : <span />}
            <span className="hint" id="c-msg-count">{len} / 900</span>
          </div>
        </div>
      </div>
      <div className="lockline"><Icon name="lock" size={14} />We use these details only to reply to you. Don’t include passwords or payment details.</div>
      <button className="btn btn-primary btn-lg self-start" type="submit" disabled={formState.isSubmitting} aria-busy={formState.isSubmitting}>
        <Icon name="send" size={16} />{formState.isSubmitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
