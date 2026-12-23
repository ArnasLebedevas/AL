"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/**
 * The one place GSAP is configured. Import gsap, ScrollTrigger and useGSAP from
 * here, never from the packages, so plugins are always registered.
 *
 * House rules:
 * - The hero's text and picture are CSS only: GSAP starts after hydration and
 *   would flash there. Only the live map behind them uses it.
 * - Everything is visible in the server HTML. A section may only hide something
 *   while it is still below the viewport (see `onArrival`), so no-JS, reduced
 *   motion and a mid-page reload always show finished content.
 * - Animate transform, opacity and clip-path only. Never tween a colour to a
 *   resolved value: it goes stale when the theme changes.
 */
gsap.registerPlugin(useGSAP, ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: "power3.out", duration: 0.9 });

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Plays a timeline once when `el` scrolls into view. Does nothing if the
 * element has already been seen or the visitor prefers reduced motion. Keyboard
 * focus landing inside finishes it at once. Call inside useGSAP.
 */
export function onArrival(el: HTMLElement, build: (tl: gsap.core.Timeline) => void, start = "top 75%") {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start, once: true } });
    build(tl);
    const finish = () => tl.progress(1);
    el.addEventListener("focusin", finish);
    return () => el.removeEventListener("focusin", finish);
  });
}

export { gsap, ScrollTrigger, useGSAP };
