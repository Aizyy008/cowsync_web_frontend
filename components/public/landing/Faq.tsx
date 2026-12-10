"use client";
import { useState } from "react";
import { Icon } from "../Icon";

export default function Faq({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq3">
      {items.map(([q, a], i) => (
        <div key={q} className="faq-row">
          <h3 className="faq-h">
            <button aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}
              <span className={`faq-ic ${open === i ? "faqon" : "faqoff"}`}><Icon name="plus" size={16} /></span>
            </button>
          </h3>
          <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={open !== i}>
            <p>{a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
