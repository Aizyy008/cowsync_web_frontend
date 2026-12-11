"use client";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { onTheme, resolvedTheme } from "@/lib/theme";

/** sonner toasts in the console's current colours (follows the theme switch and the OS in "system"). */
export default function ConsoleToaster() {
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
  return <Toaster position="top-center" richColors closeButton theme={theme} />;
}
