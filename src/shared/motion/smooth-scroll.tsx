"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useFinePointer, useReducedMotion } from "./use-reduced-motion";

let lenis: Lenis | null = null;

/**
 * Inertial scrolling on desktop pointers only. Touch devices keep native
 * scrolling (it already has momentum) and reduced-motion visitors get none.
 * autoRaf only ticks while Lenis is animating, so an idle page runs no loop.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    if (reduced || !fine) return;
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 0.9, autoRaf: true });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, [reduced, fine]);

  return null;
}

/** The fixed header's height, so a section lands below it, not under it. */
const headerOffset = () => -(document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0) - 16;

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

  if (lenis) {
    lenis.scrollTo(isTop ? 0 : target, { offset: isTop ? 0 : headerOffset(), onComplete: focus });
  } else {
    // CSS scroll-behavior and scroll-padding-top handle smoothness and the header offset.
    if (isTop) window.scrollTo({ top: 0 });
    else target.scrollIntoView({ block: "start" });
    focus();
  }
  history.replaceState(null, "", isTop ? location.pathname : `#${id}`);
  return true;
}
