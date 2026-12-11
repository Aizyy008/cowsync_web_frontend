/**
 * Re-mounts on every public page change, so each page fades in.
 * Opacity only: a transform here would break fixed and sticky elements inside the page.
 * Off under reduced motion (public.css).
 */
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return <div className="m-page">{children}</div>;
}
