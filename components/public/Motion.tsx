"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Scroll motion for the public site. Progressive: the server HTML is fully visible,
 * and nothing is hidden unless this runs. Elements already on screen when the page
 * loads are left alone, so there is no flash. Off under prefers-reduced-motion.
 */
const TARGETS = [
  ".sh", ".stats-lead", ".stats3 > div", ".bento > .tile", ".bento > a.tile", ".how-step", ".scen-big", ".scen",
  ".faq-intro", ".faq-row", ".plan", ".cta-box", ".featured", ".gap-row", ".ms li", ".ceo",
  ".contact-art", ".contact-card", ".contact-paper", ".lg-sum", ".lg-sec", ".lg-note",
  ".reader-intro", ".reader-img", ".reader-text > section", ".state", ".foot-grid > *",
  ".sys", ".jstep", ".how-matrix",
].map((t) => `.cs ${t}`).join(",");

function countUp(el: HTMLElement) {
  const end = Number(el.dataset.count);
  if (!Number.isFinite(end) || end <= 0) return;
  const t0 = performance.now(), dur = 1400;
  const tick = (t: number) => {
    const k = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - k, 3); // ease-out cubic
    el.textContent = Math.round(end * e).toLocaleString("en-PK");
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const vh = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const el = en.target as HTMLElement;
          el.classList.add("rv-in");
          el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
    for (const el of els) {
      if (el.classList.contains("rv")) continue;
      if (el.getBoundingClientRect().top < vh * 0.92) continue; // visible at load: leave it be
      // Stagger siblings that enter together (tiles in a row, list items).
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(TARGETS)) : [];
      el.style.setProperty("--rv-d", `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
      el.classList.add("rv");
      io.observe(el);
    }
    return () => io.disconnect();
  }, [path]);
  return null;
}
