"use client";
import { forwardRef, useId, useState } from "react";
import { Icon } from "../Icon";
import { useT } from "@/lib/i18n/client";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: string; error?: string; hint?: string; secret?: boolean };

/** Labelled input with icon, error and hint wired to aria-describedby (audit FE-14, UXW-04). */
const Field = forwardRef<HTMLInputElement, Props>(function Field({ label, icon, error, hint, secret, id, className, ...rest }, ref) {
  // Errors and hints come from form rules and the server as English keys; anything without Urdu shows as is.
  const t = useT();
  const auto = useId();
  const fid = id || auto;
  const [show, setShow] = useState(false);
  const desc = [error ? `${fid}-err` : "", hint ? `${fid}-hint` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field ${className || ""}`}>
      <label className="label" htmlFor={fid}>{label}</label>
      <div className="inwrap">
        {icon && <span className="lead-ic"><Icon name={icon} size={16} /></span>}
        <input ref={ref} id={fid} className={`input${error ? " is-invalid" : ""}`} aria-invalid={!!error} aria-describedby={desc} {...rest} type={secret ? (show ? "text" : "password") : rest.type} />
        {secret && (
          <button type="button" className="iconbtn trail eye" aria-label={show ? t("Hide password") : t("Show password")} aria-pressed={show} onClick={() => setShow(!show)}>
            <Icon name={show ? "eyeoff" : "eye"} size={18} />
          </button>
        )}
      </div>
      {error && <span className="err" id={`${fid}-err`} role="alert"><Icon name="alert" size={14} />{t(error)}</span>}
      {hint && <span className="hint" id={`${fid}-hint`}>{t(hint)}</span>}
    </div>
  );
});

export default Field;
