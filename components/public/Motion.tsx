"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Scroll motion for the public site. Progressive: the server HTML is fully visible,
 * and nothing is hidden unless this runs. Elements already on screen when the page
 * loads are left alone, so there is no flash. Off under prefers-reduced-motion.
 *
 * What it does:
 * - reveals sections, tiles and steps as they scroll in (with a short stagger)
 * - starts the draw / grow / pop effects inside them (CSS in public.css)
 * - counts numbers up (data-count)
 * - pauses looping ornaments while they are off screen
 * - moves [data-px] layers for a gentle parallax, on large pointer screens only
 */
const TARGETS = [
  ".sh", ".stats-lead", ".stats3 > div", ".bento > .tile", ".bento > a.tile", ".how-step", ".scen-big", ".scen",
  ".faq-intro", ".faq-row", ".plan", ".cta-box", ".featured", ".gap-row", ".ms li", ".ceo",
  ".contact-art", ".contact-card", ".contact-paper", ".lg-sum", ".lg-sec", ".lg-note",
  ".reader-intro", ".reader-img", ".reader-text > section", ".state", ".foot-grid > *",
  ".sys", ".jstep", ".how-matrix", "[data-m]",
].map((t) => `.cs ${t}`).join(",");

/** Containers whose looping animations can pause while off screen. */
const LOOPS = ".ring3,.pulse3,.fence3,.ecg3,.flow3,.spk";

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

  // Animated illustrations (native SVG animation, svg[data-smil]): loop while on screen, pause off screen,
  // and under reduced motion hold the moment named in data-still (seconds).
  useEffect(() => {
    const svgs = Array.from(document.querySelectorAll<SVGSVGElement>("svg[data-smil]"));
    if (!svgs.length) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let seen: IntersectionObserver | null = null;
    const hold = (s: SVGSVGElement) => {
      try {
        s.pauseAnimations();
        s.setCurrentTime(Number(s.dataset.still) || 0);
      } catch {
        /* SVG animation not supported: the static drawing stays */
      }
    };
    const apply = () => {
      seen?.disconnect();
      seen = null;
      if (mq.matches) return svgs.forEach(hold);
      svgs.forEach((s) => s.unpauseAnimations?.());
      if (!("IntersectionObserver" in window)) return;
      seen = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          const s = en.target as SVGSVGElement;
          if (en.isIntersecting) s.unpauseAnimations?.();
          else s.pauseAnimations?.();
        }),
        { rootMargin: "120px" },
      );
      svgs.forEach((s) => seen!.observe(s));
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      seen?.disconnect();
    };
  }, [path]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const vh = window.innerHeight;
    const phone = window.matchMedia("(max-width: 640px)").matches;
    const step = phone ? 50 : 70, cap = phone ? 4 : 6;

    const reveal = (el: HTMLElement) => {
      el.classList.add("rv-in");
      el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
    };

    // 1. Scroll reveal.
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          reveal(en.target as HTMLElement);
          io.unobserve(en.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
    const marked: HTMLElement[] = [];
    for (const el of els) {
      if (el.classList.contains("rv")) continue;
      if (el.parentElement?.closest(".rv")) continue; // a parent already reveals it
      if (el.getBoundingClientRect().top < vh * 0.92) continue; // visible at load: leave it be
      // Stagger siblings that enter together (tiles in a row, list items).
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(TARGETS)) : [];
      el.style.setProperty("--rv-d", `${Math.min(Math.max(sibs.indexOf(el), 0), cap) * step}ms`);
      el.classList.add("rv");
      marked.push(el);
      io.observe(el);
    }

    // Safety net: anything on screen that somehow was not revealed shows up anyway.
    const safety = window.setInterval(() => {
      for (const el of marked) {
        if (el.classList.contains("rv-in")) continue;
        const r = el.getBoundingClientRect();
        // A fast fling can carry an element past the screen between observer callbacks; anything on screen or
        // already scrolled past shows, so nothing above the reader stays hidden.
        // if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
        if (r.top < window.innerHeight) reveal(el);
      }
    }, 1500);
    const showAll = () => marked.forEach(reveal);
    window.addEventListener("beforeprint", showAll);

    // 2. Pause looping ornaments while off screen.
    const loopHosts = Array.from(document.querySelectorAll<HTMLElement>(".cs svg, .cs .spk-wrap")).filter((h) => h.querySelector(LOOPS) || h.matches(LOOPS));
    const pauser = new IntersectionObserver((entries) => {
      for (const en of entries) (en.target as HTMLElement).classList.toggle("m-off", !en.isIntersecting);
    }, { rootMargin: "120px 0px" });
    loopHosts.forEach((h) => pauser.observe(h));

    // 3. Parallax on large screens with a fine pointer only.
    const layers = Array.from(document.querySelectorAll<HTMLElement>(".cs [data-px]"));
    const big = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (y > window.innerHeight * 1.5) return; // heroes only; nothing to move further down
        for (const l of layers) l.style.transform = `translate3d(0, ${(y * Number(l.dataset.px || 0)).toFixed(1)}px, 0)`;
      });
    };
    const useParallax = layers.length > 0 && big.matches;
    if (useParallax) {
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    return () => {
      io.disconnect();
      pauser.disconnect();
      window.clearInterval(safety);
      window.removeEventListener("beforeprint", showAll);
      if (useParallax) window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
      layers.forEach((l) => (l.style.transform = ""));
    };
  }, [path]);
  return null;
}
