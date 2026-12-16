"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/shared/motion/use-reduced-motion";

/**
 * Feeds the pointer position over the hero (-1..1 on each axis) into CSS as
 * --px / --py, so the photo shifts slightly with it and the sheet reads as
 * having depth. Fine pointers and full motion only; written straight to
 * style, no React state.
 */
export function HeroTile({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    const area = el?.closest("section");
    if (!el || !area || !fine || reduced) return;

    let frame = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5)));
      const py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.5)));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", px.toFixed(3));
        el.style.setProperty("--py", py.toFixed(3));
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [fine, reduced]);

  return (
    <figure ref={ref} className={className}>
      {children}
    </figure>
  );
}
