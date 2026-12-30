"use client";
import { useId, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { Input } from "./ui";

export type PickItem = { id: number; title: string; sub: string; note?: string };

/** Pick one from a list of records. Real radio buttons, so the arrow keys work; long lists get a filter box. */
export function PickList({ items, value, onChange, label, filterLabel, disabled }: { items: PickItem[]; value: number | null; onChange: (id: number) => void; label: string; filterLabel: string; disabled?: boolean }) {
  const tr = useT();
  const name = useId();
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase();
  const shown = words ? items.filter((i) => `${i.title} ${i.sub} ${i.note || ""}`.toLowerCase().includes(words)) : items;
  return (
    <div className="adm-choose">
      {items.length > 6 && <Input type="search" aria-label={filterLabel} placeholder={filterLabel} maxLength={60} value={q} onChange={(e) => setQ(e.target.value)} />}
      <div className="adm-choose-list" role="radiogroup" aria-label={label}>
        {shown.map((i) => (
          <label key={i.id} className={`adm-choose-row${value === i.id ? " on" : ""}`}>
            <input type="radio" name={name} checked={value === i.id} disabled={disabled} onChange={() => onChange(i.id)} />
            <span className="adm-choose-main">
              <b>
                <bdi>{i.title}</bdi>
              </b>
              {i.sub && <span>{i.sub}</span>}
            </span>
            {i.note && <span className="adm-choose-note">{i.note}</span>}
          </label>
        ))}
        {shown.length === 0 && <p className="muted small adm-choose-none">{tr("Nothing matches. Try other words.")}</p>}
      </div>
    </div>
  );
}
