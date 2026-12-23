"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

/**
 * Pulls its child a few pixels toward the pointer, telling the visitor "this is
 * the thing to press", and lets it swing back. Mouse and full motion only. The
 * outer span is measured and never moves, so there is no feedback loop.
 */
export function Magnetic({ children, strength = 0.25 }: { children: React.ReactNode; strength?: number }) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
      const area = outer.current;
      const pull = inner.current;
      if (!area || !pull) return;

      const move = (e: PointerEvent) => {
        const r = area.getBoundingClientRect();
        gsap.to(pull, {
          x: (e.clientX - r.left - r.width / 2) * strength,
          y: (e.clientY - r.top - r.height / 2) * strength,
          duration: 0.35,
          overwrite: true,
        });
      };
      const release = () => gsap.to(pull, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: true });

      area.addEventListener("pointermove", move, { passive: true });
      area.addEventListener("pointerleave", release);
      return () => {
        area.removeEventListener("pointermove", move);
        area.removeEventListener("pointerleave", release);
      };
    });
  }, [strength]);

  return (
    <span ref={outer} className="inline-block">
      <span ref={inner} className="inline-block">
        {children}
      </span>
    </span>
  );
}
