"use client";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { onTheme, resolvedTheme } from "@/lib/theme";
import { useDir, useLang } from "@/lib/i18n/client";

/**
 * sonner toasts in the console's current colours (follows the theme switch and the OS in "system") and in the
 * page's direction. It also keeps <html lang dir> in step after client navigation (the layout's boot script
 * only runs on a full page load).
 */
export default function ConsoleToaster() {
  const lang = useLang();
  const dir = useDir();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const sync = () => setTheme(resolvedTheme());
    sync();
    const off = onTheme(() => setTimeout(sync, 0));
    const m = window.matchMedia("(prefers-color-scheme: dark)");
    m.addEventListener?.("change", sync);
    return () => {
      off();
      m.removeEventListener?.("change", sync);
    };
  }, []);
  return <Toaster position="top-center" richColors closeButton theme={theme} dir={dir} />;
}
