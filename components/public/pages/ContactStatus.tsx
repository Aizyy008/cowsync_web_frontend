"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";

type Step = { key: "received" | "read" | "answered" | "solved"; label: string; done: boolean; at: string | null };
type Status = {
  status: Step["key"];
  name: string;
  topic: string;
  message: string;
  steps: Step[];
  replies: { at: string | null; text: string }[];
};

const NOTE: Record<Step["key"], string> = {
  received: "It's in the CowSync support inbox.",
  read: "A person from our team has opened it.",
  answered: "We replied to the email you wrote from.",
  solved: "We've marked this as done. Write again any time.",
};
const POLL_MS = 10000;

const when = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export default function ContactStatus({ refToken }: { refToken: string }) {
  const [phase, setPhase] = useState<"checking" | "ask" | "show">("checking");
  const [data, setData] = useState<Status | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState("");
  const [offline, setOffline] = useState(false);
  const etag = useRef<string | null>(null);
  const last = useRef<string>("");
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(false); // the timeline was open before (so a 204 means the access ran out)
  const q = encodeURIComponent(refToken);

  const accept = useCallback((s: Status, announce: boolean) => {
    const done = s.steps.filter((x) => x.done).map((x) => x.key).join(",") + `|${s.replies.length}`;
    if (announce && last.current && last.current !== done) {
      const step = [...s.steps].reverse().find((x) => x.done);
      setLive(`Status updated: ${step ? step.label : "changed"}.`);
    }
    last.current = done;
    setData(s);
  }, []);

  const poll = useCallback(
    async (announce: boolean) => {
      try {
        const res = await fetch(`/api/contact-status?ref=${q}`, { cache: "no-store", headers: etag.current ? { "If-None-Match": etag.current } : {} });
        setOffline(false);
        if (res.status === 304) return;
        if (res.status === 204) {
          etag.current = null;
          if (shown.current) setError("For your privacy, please confirm your email again.");
          setPhase("ask");
          return;
        }
        if (!res.ok) return;
        etag.current = res.headers.get("etag");
        accept((await res.json()) as Status, announce);
        setPhase("show");
      } catch {
        setOffline(true);
      }
    },
    [q, accept],
  );

  // First visit: a saved confirmation opens the status straight away; otherwise ask for the email.
  useEffect(() => {
    void poll(false).then(() => setPhase((p) => (p === "checking" ? "ask" : p)));
  }, [poll]);

  // Live updates: every 10 seconds while the tab is visible, and right away when it comes back.
  useEffect(() => {
    if (phase !== "show") return;
    let t: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      clearInterval(t);
      if (document.visibilityState === "visible") t = setInterval(() => void poll(true), POLL_MS);
    };
    const onVis = () => {
      if (document.visibilityState === "visible") void poll(true);
      start();
    };
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [phase, poll]);

  useEffect(() => {
    shown.current = phase === "show";
    if (phase === "show") heading.current?.focus();
  }, [phase]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setError("Enter the email address you wrote from.");
    setBusy(true);
    try {
      const res = await fetch("/api/contact-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: refToken, email: value }) });
      const body = await res.json().catch(() => null);
      if (res.ok && body) {
        etag.current = null;
        accept(body as Status, false);
        setPhase("show");
      } else if (res.status === 429) {
        setError(body?.error?.message || "Too many tries. Please wait an hour and try again.");
      } else {
        setError(body?.error?.message || "That email doesn't match this message, or the link has expired.");
      }
    } catch {
      setError("We can't reach CowSync right now. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (phase === "checking")
    return (
      <div className="cst-wait" role="status">
        <span className="cst-spin" aria-hidden="true" />
        Opening your message…
      </div>
    );

  if (phase === "ask" || !data)
    return (
      <form className="cst-ask" onSubmit={submit} noValidate>
        <span className="cst-ico" aria-hidden="true">
          <Icon name="lock" size={20} />
        </span>
        <h2>Confirm it&apos;s you</h2>
        <p className="muted">Enter the email you wrote to us from. We only show a message to the person who sent it.</p>
        {error && (
          <div className="alert alert-bad" role="alert">
            <Icon name="alert" size={18} />
            <div>
              <p>{error}</p>
            </div>
          </div>
        )}
        <div className="field">
          <label className="label" htmlFor="cst-email">Email</label>
          <input id="cst-email" className={`input${error ? " is-invalid" : ""}`} type="email" inputMode="email" autoComplete="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} required />
        </div>
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy} aria-busy={busy}>
          {busy ? "Checking…" : "Show status"}
        </button>
        <p className="small muted cst-foot">
          Link not working? <Link href="/contact">Send us a new message</Link>.
        </p>
      </form>
    );

  // const current = [...data.steps].reverse().find((s) => s.done);  // was used by the status chip
  return (
    <div className="cst-show">
      <p className="sr" aria-live="polite">
        {live}
      </p>
      <div className="cst-head">
        {/* The timeline below already names the current step; a chip with the same word repeated it.
        <span className={`chip ${data.status === "solved" ? "chip-ok" : "chip-info"}`}>{current?.label || "Received"}</span> */}
        <h2 ref={heading} tabIndex={-1}>
          {data.name ? `Hi ${data.name}, here's your message` : "Here's your message"}
        </h2>
        <span className="small muted cst-live">
          <span className={`cst-pulse${offline ? " is-off" : ""}`} aria-hidden="true" />
          {offline ? "Offline, retrying" : "Updates live"}
        </span>
      </div>
      <ol className="sent-steps cst-steps">
        {data.steps.map((s, i) => (
          <li key={s.key} className={s.done ? "is-done" : ""}>
            <span className="sent-dot" aria-hidden="true">
              {s.done ? <Icon name="check" size={14} /> : i + 1}
            </span>
            <div>
              <b>
                {s.label}
                {s.done && s.at && <time dateTime={s.at}>{when(s.at)}</time>}
              </b>
              <span>{s.done ? NOTE[s.key] : "Not yet"}</span>
            </div>
          </li>
        ))}
      </ol>
      {data.replies.length > 0 && (
        <section className="cst-replies" aria-label="Our replies">
          {data.replies.map((r, i) => (
            <div key={i} className="cst-reply">
              <span className="small muted">
                CowSync support{r.at ? ` · ${when(r.at)}` : ""}
              </span>
              <p>{r.text}</p>
            </div>
          ))}
        </section>
      )}
      <details className="cst-msg">
        <summary>Your message{data.topic ? ` about ${data.topic.toLowerCase()}` : ""}</summary>
        <p>{data.message}</p>
      </details>
    </div>
  );
}
