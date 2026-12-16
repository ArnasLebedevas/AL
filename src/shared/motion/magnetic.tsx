"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "./use-reduced-motion";

/**
 * Pulls its child a few pixels toward the pointer, telling the visitor
 * "this is the thing to press". Fine pointers only; reduced motion disables it.
 * The outer span is measured and never moves (no feedback loop); the inner
 * one is moved by writing transform directly (no React state).
 */
export function Magnetic({ children, strength = 0.25 }: { children: React.ReactNode; strength?: number }) {
  const outerRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || !fine || reduced) return;

    let frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = outer.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        inner.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      inner.style.transform = "";
    };
    outer.addEventListener("pointermove", move, { passive: true });
    outer.addEventListener("pointerleave", leave);
    return () => {
      outer.removeEventListener("pointermove", move);
      outer.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [fine, reduced, strength]);

  return (
    <span ref={outerRef} className="magnetic inline-block">
      <span ref={innerRef} className="magnetic-inner inline-block">
        {children}
      </span>
    </span>
  );
}
