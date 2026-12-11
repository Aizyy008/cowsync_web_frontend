"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/public/Icon";
import { currentTheme, onTheme, setTheme, THEMES, type ThemePref } from "@/lib/theme";

const LABEL: Record<ThemePref, string> = { system: "System", light: "Light", dark: "Dark" };
const ICON: Record<ThemePref, string> = { system: "monitor", light: "sun", dark: "moon" };

/** Three-way theme choice as a radio group (arrow keys move, like native radios). */
export default function ThemeSwitch({ label }: { label: string }) {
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
        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
        const next = THEMES[(THEMES.indexOf(pref) + d + THEMES.length) % THEMES.length];
        pick(next);
        (e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement | null)?.focus();
      }}
    >
      {THEMES.map((t) => (
        <button key={t} type="button" role="radio" data-v={t} aria-checked={pref === t} tabIndex={pref === t ? 0 : -1} onClick={() => pick(t)}>
          <Icon name={ICON[t]} size={15} />
          {LABEL[t]}
        </button>
      ))}
    </div>
  );
}
