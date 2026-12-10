"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

type Props = {
  loginBg: React.ReactNode;
  signupBg: React.ReactNode;
  loginScene: React.ReactNode;
  signupScene: React.ReactNode;
};

/** Hidden half: not focusable and not read out (React 18 passes the attribute through as is). */
const off = (hidden: boolean) => (hidden ? ({ inert: "", "aria-hidden": true } as Record<string, unknown>) : {});

function SignupPane() {
  return <SignupForm paid={useSearchParams().get("checkout") === "success"} />;
}

/**
 * Sign in and sign up on one page. It lives in the shared (auth) layout, so moving between
 * /login and /signup keeps it mounted and the panel slides across instead of the page reloading.
 * Back and Forward work as normal links.
 */
export default function AuthSwitch({ loginBg, signupBg, loginScene, signupScene }: Props) {
  const signup = usePathname().startsWith("/signup");
  const first = useRef(true);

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
  }, [signup]);

  return (
    <div className={`auth sw${signup ? " is-signup" : ""}`}>
      <div className="auth-sweep" aria-hidden="true" />
      <aside className="authside">
        <div className="auth-bg" data-on={!signup}>{loginBg}</div>
        <div className="auth-bg" data-on={signup}>{signupBg}</div>
        <Link href="/" className="auth-brand">
          <img src="/brand/logo.svg" alt="" width={44} height={44} />
          <b>CowSync</b>
        </Link>
        <div className="auth-scenes">
          <div className="auth-scene s-login" data-on={!signup} {...off(signup)}>{loginScene}</div>
          <div className="auth-scene s-signup" data-on={signup} {...off(!signup)}>{signupScene}</div>
        </div>
        <p className="auth-legal">
          © {new Date().getFullYear()} CowSync · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
        </p>
      </aside>
      <main id="main" className="auth-main">
        <div className="auth-box">
          <div className="auth-pane p-login" data-on={!signup} {...off(signup)}>
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <div className="auth-pane p-signup" data-on={signup} {...off(!signup)}>
            <Suspense>
              <SignupPane />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
