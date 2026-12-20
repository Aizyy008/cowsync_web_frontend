"use client";
import { toast } from "sonner";
import { Icon } from "../Icon";
import { useT } from "@/lib/i18n/client";

export default function ShareButtons({ title }: { title: string }) {
  const t = useT();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("Link copied"));
    } catch {
      toast.error(t("Couldn’t copy the link. Copy it from the address bar."));
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
      } catch {
        /* closed by the user */
      }
    } else copy();
  };
  return (
    <div className="share">
      <button className="iconbtn share-btn" aria-label={t("Copy link")} onClick={copy}><Icon name="copy" size={16} /></button>
      <button className="iconbtn share-btn" aria-label={t("Share")} onClick={share}><Icon name="send" size={16} /></button>
      <button className="iconbtn share-btn" aria-label={t("Print or save as PDF")} onClick={() => window.print()}><Icon name="download" size={16} /></button>
    </div>
  );
}
