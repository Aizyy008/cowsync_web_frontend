"use client";
import EmptyArt from "@/components/console/EmptyArt";
import { useT } from "@/lib/i18n/client";

/** Last line of defence: a page that fails to render shows this instead of a blank screen. */
export default function FarmError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const tr = useT();
  return (
    <div className="card">
      <div className="empty adm-empty" role="alert">
        <EmptyArt kind="gate" />
        <h3>{tr("This page hit a problem")}</h3>
        <p>{tr("Your records are safe and nothing was changed. Load the page again; if it keeps happening, reload the browser tab.")}</p>
        <button type="button" className="btn btn-secondary" onClick={reset}>
          {tr("Try again")}
        </button>
      </div>
    </div>
  );
}
