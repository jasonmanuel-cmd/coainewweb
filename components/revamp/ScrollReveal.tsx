"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide motion.
 *  - Scroll reveal: elements that start below the fold fade and rise into place as they come into
 *    view, staggered within their section. Elements already in view are never hidden, so there is
 *    no flash, and nothing is hidden at all without JavaScript or with "reduce motion" on.
 *  - Header shadow once the page has scrolled.
 * A timer reveals anything left hidden so content can never stay invisible.
 */
const TARGETS = [
  ".coai-launch section:not(.cl-hero) :is(.cl-kicker, h2, .cl-intro, .cl-card, .cl-process, .cl-trust, .cl-calculator, .cl-callback, .cr-card, .cl-fine, figure.cl-brand-art, .coai-work-card, .coai-founder-wrap, .coai-scanner, .coai-demo-frame, .coai-ledger)",
  ".coai-launch .cl-faq details",
  ".coai-launch .cl-end :is(p, .cl-actions)",
  ".cl-footer-grid > div",
  ".m-legal-wrap > *"
].join(",");

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const onScroll = () => root.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const fold = window.innerHeight * 0.92;
    const perSection = new Map<Element, number>();
    const hidden: HTMLElement[] = [];

    document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
      if (el.hasAttribute("data-reveal") || el.getBoundingClientRect().top < fold) return;
      const group = el.closest("section, .m-legal-wrap, footer") ?? document.body;
      const index = perSection.get(group) ?? 0;
      perSection.set(group, index + 1);
      el.style.setProperty("--reveal-i", String(Math.min(index, 6)));
      el.setAttribute("data-reveal", "");
      hidden.push(el);
    });
    if (!hidden.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    hidden.forEach((el) => observer.observe(el));
    const safety = window.setTimeout(() => hidden.forEach((el) => el.classList.add("is-in")), 6000);
    return () => {
      window.clearTimeout(safety);
      observer.disconnect();
      hidden.forEach((el) => {
        el.removeAttribute("data-reveal");
        el.classList.remove("is-in");
        el.style.removeProperty("--reveal-i");
      });
    };
  }, [pathname]);

  return null;
}
