"use client";
/**
 * First-visit intro. Plays once per device (flag `cs_intro_seen`, no personal data),
 * closes itself after 5.2 s, and can be skipped with the button or Esc.
 * The drawing is server-rendered (IntroArt) and passed in as children.
 */
import { Fragment, useCallback, useEffect, useRef, useState } from "react";

const KEY = "cs_intro_seen";
const WORDS = ["Know", "before", "it"];

export default function IntroSplash({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"on" | "exit" | "off">("on");
  const skipRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);

  const close = useCallback(() => {
    setPhase((p) => {
      if (p !== "on") return p;
      timers.current.push(window.setTimeout(() => setPhase("off"), 900));
      return "exit";
    });
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(KEY) === "1";
      localStorage.setItem(KEY, "1");
    } catch {
      seen = false;
    }
    if (seen) {
      setPhase("off");
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(window.setTimeout(close, reduce ? 2600 : 5200));
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const t = timers.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      t.forEach(clearTimeout);
    };
  }, [close]);

  useEffect(() => {
    const root = document.documentElement;
    if (phase === "off") root.style.removeProperty("overflow");
    else if (!root.classList.contains("intro-seen")) root.style.overflow = "hidden";
  }, [phase]);

  if (phase === "off") return null;
  return (
    <div className={`ic-ov${phase === "exit" ? " ic-exit" : ""}`} role="dialog" aria-modal="true" aria-label="CowSync intro">
      <div className="ic">
        {children}
        <div className="ic-logo">
          <img src="/brand/logo.svg" alt="CowSync logo" />
        </div>
        <div className="ic-copy">
          <div className="ic-word">COWSYNC</div>
          <p className="ic-slogan">
            {/* Space sits between the spans: a trailing space inside an inline-block span is dropped. */}
            {WORDS.map((w, i) => (
              <Fragment key={w}>
                <span style={{ animationDelay: `${(3.15 + i * 0.18).toFixed(2)}s` }}>{w}</span>{" "}
              </Fragment>
            ))}
            <span style={{ animationDelay: "3.69s" }}>
              <em>shows.</em>
            </span>
          </p>
          <p className="ic-urdu">
            <b>Gaaye bolti nahi.</b> CowSync batata hai.
          </p>
        </div>
      </div>
      <div className="ic-bar"><i /></div>
      <div className="ic-hint">First visit only · press Esc or Skip to go straight in</div>
      <button ref={skipRef} className="ic-skip" onClick={close}>Skip intro</button>
    </div>
  );
}
