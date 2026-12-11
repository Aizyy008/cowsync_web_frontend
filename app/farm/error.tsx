"use client";
import EmptyArt from "@/components/console/EmptyArt";

/** Last line of defence: a page that fails to render shows this instead of a blank screen. */
export default function FarmError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card">
      <div className="empty adm-empty" role="alert">
        <EmptyArt kind="gate" />
        <h3>This page hit a problem</h3>
        <p>Your records are safe and nothing was changed. Load the page again; if it keeps happening, reload the browser tab.</p>
        <button type="button" className="btn btn-secondary" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
