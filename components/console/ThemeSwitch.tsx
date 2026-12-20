"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/public/Icon";
import { currentTheme, onTheme, setTheme, THEMES, type ThemePref } from "@/lib/theme";
import { tk } from "@/lib/i18n";
import { useT } from "@/lib/i18n/client";

const LABEL: Record<ThemePref, string> = { system: tk("System"), light: tk("Light"), dark: tk("Dark") };
const ICON: Record<ThemePref, string> = { system: "monitor", light: "sun", dark: "moon" };

/** Three-way theme choice as a radio group (arrow keys move, like native radios). */
export default function ThemeSwitch({ label }: { label: string }) {
  const tr = useT();
  const [pref, setPref] = useState<ThemePref>("system");
  useEffect(() => {
    setPref(currentTheme());
    return onTheme(setPref);
  }, []);
  const pick = (p: ThemePref) => {
    setPref(p);
    setTheme(p);
  };
  return (
    <div
      className="theme-seg"
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) => {
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
        e.preventDefault();
        // const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
        // Right to left (Urdu): the right arrow moves back, as native radios do.
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        const fwd = e.key === "ArrowDown" || (e.key === "ArrowRight" ? !rtl : e.key === "ArrowLeft" ? rtl : false);
        const d = fwd ? 1 : -1;
        const next = THEMES[(THEMES.indexOf(pref) + d + THEMES.length) % THEMES.length];
        pick(next);
        (e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement | null)?.focus();
      }}
    >
      {THEMES.map((t) => (
        <button key={t} type="button" role="radio" data-v={t} aria-checked={pref === t} tabIndex={pref === t ? 0 : -1} onClick={() => pick(t)}>
          <Icon name={ICON[t]} size={15} />
          {tr(LABEL[t])}
        </button>
      ))}
    </div>
  );
}
