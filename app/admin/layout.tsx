import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
// import { Toaster } from "sonner";  // now ConsoleToaster, which follows the theme
// import { inter, manrope } from "@/app/fonts";
import { inter, manrope, naskh } from "@/app/fonts";
import AdminShell from "@/components/admin/AdminShell";
import ConsoleToaster from "@/components/admin/ConsoleToaster";
import { parseTheme, THEME_COOKIE, themeBootScript } from "@/lib/theme";
import type { Me } from "@/lib/admin/api";
import { AT, DJANGO } from "@/lib/server/auth";
import { dirOf, LANG_COOKIE, parseLang, type Lang } from "@/lib/i18n";
import { I18nProvider } from "@/lib/i18n/client";
import { getT, setLang } from "@/lib/i18n/server";
import { UR_ADMIN } from "@/lib/i18n/ur";
import "@/styles/public.css";
import "@/styles/admin.css";
import "@/styles/console-theme.css";
import "@/styles/map.css";
import "@/styles/urdu.css";

// export const metadata: Metadata = {
//   title: { default: "Admin", template: "%s · CowSync admin" },
//   robots: { index: false, follow: false },
// };
/** The console keeps one URL for both languages: the cs_lang cookie (set by the switch) picks the language. */
async function consoleLang(): Promise<Lang> {
  return parseLang((await cookies()).get(LANG_COOKIE)?.value);
}
export async function generateMetadata(): Promise<Metadata> {
  const t = getT(await consoleLang());
  return { title: { default: t("Admin"), template: t("%s · CowSync admin") }, robots: { index: false, follow: false } };
}
/** Sets <html lang dir> before paint (the root layout renders English), so the scrollbar side and screen readers are right. */
const htmlGate = (lang: Lang) => `document.documentElement.lang='${lang}';document.documentElement.dir='${dirOf(lang)}'`;
export const dynamic = "force-dynamic";

/** The real gate: Django confirms the token belongs to an active, unblocked Admin before any page renders. */
async function currentAdmin(): Promise<Me | "expired" | "blocked" | "denied" | "down"> {
  const token = (await cookies()).get(AT)?.value;
  if (!token) return "expired";
  if (!DJANGO) return "down";
  try {
    const r = await fetch(`${DJANGO}/api/v1/auth/me/`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (r.status === 401) {
      const code = await r.json().then((j) => j?.error?.code).catch(() => "");
      return code === "account_blocked" ? "blocked" : "expired";
    }
    if (!r.ok) return r.status === 403 ? "denied" : "down";
    const me = (await r.json()) as Me;
    return me.role === "Admin" ? me : "denied";
  } catch {
    return "down";
  }
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await currentAdmin();
  if (me === "expired") redirect("/api/auth/end?why=expired&next=%2Fadmin");
  if (me === "blocked") redirect("/api/auth/end?why=blocked");
  if (me === "denied") redirect("/api/auth/end?why=denied");
  const pref = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  const lang = await consoleLang();
  setLang(lang);
  const t = getT(lang);
  return (
    // data-theme is final on the server for light/dark; "system" is resolved by the inline script before paint.
    <div lang={lang} dir={dirOf(lang)} className={`cs adm ${inter.variable} ${manrope.variable} ${naskh.variable}`} data-theme-pref={pref} data-theme={pref === "dark" ? "dark" : "light"} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: themeBootScript + ";" + htmlGate(lang) }} />
      {/* English ships no catalogue; Urdu gets the shared, console and admin parts only. */}
      <I18nProvider lang={lang} dict={lang === "ur" ? UR_ADMIN : undefined}>
        {me === "down" ? (
          <main className="adm-down">
            <div className="empty">
              <h1>{t("The admin console can't reach the server")}</h1>
              <p>{t("The CowSync API didn't answer. Your data is safe. Try again in a minute.")}</p>
              <a className="btn btn-primary" href="/admin">
                {t("Try again")}
              </a>
            </div>
          </main>
        ) : (
          <AdminShell me={me}>{children}</AdminShell>
        )}
        <ConsoleToaster />
      </I18nProvider>
    </div>
  );
}
