import "@/styles/public.css";
import Link from "next/link";
import { Seal } from "@/components/brand/Loader";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="cs cs-screen dark nf" id="main">
      <Seal size={140} />
      <span className="cs-word">Page not found</span>
      <p className="nf-p">This page has moved or never existed. Check the address, or head back home.</p>
      <div className="nf-actions">
        <Link className="btn btn-hay" href="/">Back to home</Link>
        <Link className="btn btn-ghostdark" href="/blog">Read the blog</Link>
      </div>
    </main>
  );
}
