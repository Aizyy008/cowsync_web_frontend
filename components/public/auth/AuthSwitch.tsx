"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
// import { Suspense, useEffect, useRef } from "react";
import { Suspense, useEffect, useRef, useState } from "react";
import ForgotForm from "./ForgotForm";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import LangSwitch from "@/components/i18n/LangSwitch";
import { stripLang } from "@/lib/i18n";
import { useHref, useT } from "@/lib/i18n/client";

type Props = {
  loginBg: React.ReactNode;
  signupBg: React.ReactNode;
  loginScene: React.ReactNode;
  signupScene: React.ReactNode;
  forgotBg: React.ReactNode;
  forgotScene: React.ReactNode;
};

type Mode = "login" | "signup" | "forgot";
// const modeOf = (path: string): Mode => (path.startsWith("/signup") ? "signup" : path.startsWith("/forgot-password") ? "forgot" : "login");
const modeOf = (raw: string): Mode => {
  const path = stripLang(raw); // "/ur/signup" is the same page in Urdu
  return path.startsWith("/signup") ? "signup" : path.startsWith("/forgot-password") ? "forgot" : "login";
};

/** Hidden half: not focusable and not read out (React 18 passes the attribute through as is). */
// React 19 treats inert as a boolean, so "" now means "not inert" and the hidden forms stayed reachable by Tab:
// const off = (hidden: boolean) => (hidden ? ({ inert: "", "aria-hidden": true } as Record<string, unknown>) : {});
const off = (hidden: boolean) => (hidden ? ({ inert: true, "aria-hidden": true } as Record<string, unknown>) : {});

function SignupPane() {
  return <SignupForm paid={useSearchParams().get("checkout") === "success"} />;
}

/**
 * Sign in, sign up and password reset on one page. It lives in the shared (auth) layout, so moving
 * between /login, /signup and /forgot-password keeps it mounted and the panel slides across instead
 * of the page reloading. Sign up and reset sit on the swapped side, so sign in -> either one plays
 * the full sweep and sign up <-> reset only fades the scene and form.
 * Back and Forward work as normal links.
 */
export default function AuthSwitch({ loginBg, signupBg, loginScene, signupScene, forgotBg, forgotScene }: Props) {
  // const signup = usePathname().startsWith("/signup");
  const t = useT();
  const href = useHref();
  const mode = modeOf(usePathname());
  const signup = mode === "signup";
  const forgot = mode === "forgot";
  const login = mode === "login";
  const first = useRef(true);
  // A fresh reset form on every visit, so no old code or reset token stays in memory. It is
  // replaced when you leave reset (while hidden), so arriving never flashes a remount.
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    if (!forgot) setVisit((v) => v + 1);
  }, [forgot]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    // Move focus to the new form's heading once it is visible, so keyboard and screen reader users follow the switch.
    const t = window.setTimeout(() => {
      const h = document.querySelector<HTMLElement>('.auth-pane[data-on="true"] .auth-h');
      if (!h) return;
      if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
    }, still ? 0 : 1000);
    return () => window.clearTimeout(t);
  // }, [signup]);
  }, [mode]);

  return (
    // <div className={`auth sw${signup ? " is-signup" : ""}`}>
    <div className={`auth sw${signup ? " is-signup" : ""}${forgot ? " is-forgot" : ""}`}>
      <div className="auth-sweep" aria-hidden="true" />
      <aside className="authside">
        {/* <div className="auth-bg" data-on={!signup}>{loginBg}</div> */}
        <div className="auth-bg" data-on={login}>{loginBg}</div>
        <div className="auth-bg" data-on={signup}>{signupBg}</div>
        <div className="auth-bg" data-on={forgot}>{forgotBg}</div>
        {/* <Link href="/" className="auth-brand">
          <img src="/brand/logo.svg" alt="" width={44} height={44} />
          <b>CowSync</b>
        </Link> */}
        {/* The sign-in pages have no site header, so the language switch sits beside the logo. */}
        <div className="auth-top">
          <Link href={href("/")} className="auth-brand">
            <img src="/brand/logo.svg" alt="" width={44} height={44} />
            <b>CowSync</b>
          </Link>
          <LangSwitch dark />
        </div>
        <div className="auth-scenes">
          {/* <div className="auth-scene s-login" data-on={!signup} {...off(signup)}>{loginScene}</div> */}
          <div className="auth-scene s-login" data-on={login} {...off(!login)}>{loginScene}</div>
          <div className="auth-scene s-signup" data-on={signup} {...off(!signup)}>{signupScene}</div>
          <div className="auth-scene s-forgot" data-on={forgot} {...off(!forgot)}>{forgotScene}</div>
        </div>
        {/* The year can differ between the UTC server and a browser in Pakistan for a few hours at New Year. */}
        <p className="auth-legal" suppressHydrationWarning>
          {/* i18n-ignore */}© {new Date().getFullYear()} CowSync · <Link href={href("/privacy")}>{t("Privacy")}</Link> · <Link href={href("/terms")}>{t("Terms")}</Link>
        </p>
      </aside>
      <main id="main" className="auth-main">
        <div className="auth-box">
          {/* <div className="auth-pane p-login" data-on={!signup} {...off(signup)}> */}
          <div className="auth-pane p-login" data-on={login} {...off(!login)}>
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <div className="auth-pane p-signup" data-on={signup} {...off(!signup)}>
            <Suspense>
              <SignupPane />
            </Suspense>
          </div>
          <div className="auth-pane p-forgot" data-on={forgot} {...off(!forgot)}>
            <ForgotForm key={visit} />
          </div>
        </div>
      </main>
    </div>
  );
}
