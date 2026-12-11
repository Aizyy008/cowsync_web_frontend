/**
 * Console theme preference: "system" follows the device, "light"/"dark" are fixed.
 * Stored in a readable cookie (so the server renders the right theme with no flash) and in localStorage.
 * Not sensitive: it only picks colours.
 */
export type ThemePref = "system" | "light" | "dark";
export const THEME_COOKIE = "cs_theme";
export const THEMES: ThemePref[] = ["system", "light", "dark"];

export const parseTheme = (v: string | undefined | null): ThemePref => (v === "light" || v === "dark" || v === "system" ? v : "system");

/**
 * Runs inline before paint inside the console root. Resolves "system" from the OS and keeps following it.
 * Kept tiny and dependency-free; the CSP already allows inline scripts.
 */
export const themeBootScript = `(function(){try{var r=document.currentScript.parentElement;var m=window.matchMedia('(prefers-color-scheme: dark)');function a(){var p=r.getAttribute('data-theme-pref')||'system';r.setAttribute('data-theme',p==='system'?(m.matches?'dark':'light'):p)}a();m.addEventListener&&m.addEventListener('change',a);window.__csThemeApply=a}catch(e){}})();`;

const listeners = new Set<(p: ThemePref) => void>();

export function currentTheme(): ThemePref {
  if (typeof document === "undefined") return "system";
  return parseTheme(document.querySelector(".cs[data-theme-pref]")?.getAttribute("data-theme-pref"));
}

export function setTheme(p: ThemePref) {
  const secure = location.protocol === "https:" ? ";Secure" : "";
  document.cookie = `${THEME_COOKIE}=${p};Path=/;Max-Age=31536000;SameSite=Lax${secure}`;
  try {
    localStorage.setItem(THEME_COOKIE, p);
  } catch {}
  document.querySelectorAll(".cs[data-theme-pref]").forEach((el) => el.setAttribute("data-theme-pref", p));
  (window as unknown as { __csThemeApply?: () => void }).__csThemeApply?.();
  listeners.forEach((l) => l(p));
}

export function onTheme(l: (p: ThemePref) => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** The colours actually in use right now (system resolved). */
export function resolvedTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return document.querySelector(".cs[data-theme]")?.getAttribute("data-theme") === "dark" ? "dark" : "light";
}
