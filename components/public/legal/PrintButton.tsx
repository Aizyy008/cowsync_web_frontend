"use client";
import { Icon } from "../Icon";
import { useT } from "@/lib/i18n/client";

export default function PrintButton() {
  const t = useT();
  return (
    <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
      <Icon name="download" size={16} />{t("Print or save as PDF")}
    </button>
  );
}
