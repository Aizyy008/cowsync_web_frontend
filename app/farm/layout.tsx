import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { inter, manrope, naskh } from "@/app/fonts";
import ConsoleToaster from "@/components/console/ConsoleToaster";
import FarmShell from "@/components/farm/FarmShell";
import type { Me } from "@/lib/admin/api";
import type { FarmContext } from "@/lib/farm/api";
import { parseTheme, THEME_COOKIE, themeBootScript } from "@/lib/theme";
import { AT, DJANGO } from "@/lib/server/auth";
import { dirOf, LANG_COOKIE, parseLang, type Lang } from "@/lib/i18n";
import { I18nProvider } from "@/lib/i18n/client";
import { getT, setLang } from "@/lib/i18n/server";
import { UR_FARM } from "@/lib/i18n/ur";
import "@/styles/public.css";
import "@/styles/admin.css";
import "@/styles/console-theme.css";
import "@/styles/map.css";
import "@/styles/farm.css";
import "@/styles/urdu.css";

// export const metadata: Metadata = {
//   title: { default: "Farm workspace", template: "%s · CowSync" },
//   robots: { index: false, follow: false },
// };
/** The workspace keeps one URL for both languages: the cs_lang cookie (set by the switch) picks the language. */
async function workspaceLang(): Promise<Lang> {
  return parseLang((await cookies()).get(LANG_COOKIE)?.value);
}
export async function generateMetadata(): Promise<Metadata> {
  const t = getT(await workspaceLang());
  return { title: { default: t("Farm workspace"), template: "%s · CowSync" }, robots: { index: false, follow: false } };
}
/** Sets <html lang dir> before paint (the root layout renders English), so the scrollbar side and screen readers are right. */
const htmlGate = (lang: Lang) => `document.documentElement.lang='${lang}';document.documentElement.dir='${dirOf(lang)}'`;
export const dynamic = "force-dynamic";

type Gate = { me: Me; ctx: FarmContext } | "expired" | "blocked" | "denied" | "down";

/** The real gate: Django confirms the token belongs to an active, unblocked Farmer before any page renders. */
async function currentFarmer(): Promise<Gate> {
  const token = (await cookies()).get(AT)?.value;
  if (!token) return "expired";
  if (!DJANGO) return "down";
  const get = (path: string) =>
    fetch(`${DJANGO}/api/v1/${path}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  try {
    const r = await get("auth/me/");
    if (r.status === 401) {
      const code = await r.json().then((j) => j?.error?.code).catch(() => "");
      return code === "account_blocked" ? "blocked" : "expired";
    }
    if (!r.ok) return r.status === 403 ? "denied" : "down";
    const me = (await r.json()) as Me;
    if (me.role !== "Farmer") return "denied";
    const c = await get("farm/context/");
    if (!c.ok) return c.status === 401 ? "expired" : c.status === 403 ? "denied" : "down";
    return { me, ctx: (await c.json()) as FarmContext };
  } catch {
    return "down";
  }
}

export default async function FarmLayout({ children }: { children: React.ReactNode }) {
  const gate = await currentFarmer();
  if (gate === "expired") redirect("/api/auth/end?why=expired&next=%2Ffarm");
  if (gate === "blocked") redirect("/api/auth/end?why=blocked");
  // Middleware already sends admins to /admin; anything else that isn't a farmer ends here.
  if (gate === "denied") redirect("/api/auth/end?why=expired");
  const pref = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  const lang = await workspaceLang();
  setLang(lang);
  const t = getT(lang);
  return (
    <div lang={lang} dir={dirOf(lang)} className={`cs adm frm ${inter.variable} ${manrope.variable} ${naskh.variable}`} data-theme-pref={pref} data-theme={pref === "dark" ? "dark" : "light"} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: themeBootScript + ";" + htmlGate(lang) }} />
      {/* English ships no catalogue; Urdu gets the shared, console and farm parts only. */}
      <I18nProvider lang={lang} dict={lang === "ur" ? UR_FARM : undefined}>
        {gate === "down" ? (
          <main className="adm-down">
            <div className="empty">
              <h1>{t("Your farm workspace can't reach the server")}</h1>
              <p>{t("The CowSync server didn't answer. Your records are safe. Try again in a minute.")}</p>
              <a className="btn btn-primary" href="/farm">
                {t("Try again")}
              </a>
            </div>
          </main>
        ) : (
          <FarmShell me={gate.me} initial={gate.ctx}>
            {children}
          </FarmShell>
        )}
        <ConsoleToaster />
      </I18nProvider>
    </div>
  );
}
