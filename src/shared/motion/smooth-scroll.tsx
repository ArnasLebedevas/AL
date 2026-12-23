"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "./gsap";
import { useFinePointer, useReducedMotion } from "./use-reduced-motion";

let lenis: Lenis | null = null;

/**
 * Inertial scrolling on desktop pointers only. Touch devices keep native
 * scrolling (it already has momentum) and reduced-motion visitors get none.
 * Lenis is driven by GSAP's ticker so scroll position and ScrollTrigger always
 * agree on the same frame.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    if (reduced || !fine) return;
    const instance = new Lenis({ lerp: 0.12, wheelMultiplier: 0.9, autoRaf: false });
    const raf = (time: number) => instance.raf(time * 1000);
    instance.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis = instance;
    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  }, [reduced, fine]);

  // Trigger positions depend on text height, which changes when web fonts land
  // and when the browser restores the page from the back/forward cache.
  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => live && ScrollTrigger.refresh());
    const restore = (e: PageTransitionEvent) => e.persisted && ScrollTrigger.refresh();
    window.addEventListener("pageshow", restore);
    return () => {
      live = false;
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  return null;
}

/** How to scroll where Lenis is not running. */
export const nativeScroll = (): ScrollBehavior => (matchMedia(MOTION_OK).matches ? "smooth" : "auto");

/**
 * Scrolls to a section, then moves focus to its heading for keyboard and
 * screen-reader users. Returns false when the section isn't on this page.
 */
export function scrollToId(id: string) {
  const isTop = id === "top";
  const target = isTop ? document.documentElement : document.getElementById(id);
  if (!target) return false;

  const focus = () => {
    const el = isTop ? document.getElementById("main-content") : (document.getElementById(`${id}-title`) ?? target);
    if (!el) return;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };

  // Both respect scroll-padding-top, which keeps the section clear of the header.
  if (lenis) {
    lenis.scrollTo(isTop ? 0 : target, { onComplete: focus });
  } else {
    if (isTop) window.scrollTo({ top: 0, behavior: nativeScroll() });
    else target.scrollIntoView({ block: "start", behavior: nativeScroll() });
    focus();
  }
  history.replaceState(null, "", isTop ? location.pathname : `#${id}`);
  return true;
}
