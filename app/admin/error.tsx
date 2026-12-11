"use client";
import EmptyArt from "@/components/admin/EmptyArt";

/** Last line of defence: a page that fails to render shows this instead of a blank screen. */
export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card">
      <div className="empty adm-empty" role="alert">
        <EmptyArt kind="error" />
        <h3>This page hit a problem</h3>
        <p>Nothing was changed. Try loading it again; if it keeps happening, reload the browser tab.</p>
        <button type="button" className="btn btn-secondary" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
