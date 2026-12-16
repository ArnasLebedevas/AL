"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "./use-reduced-motion";

/**
 * A map reticle that joins the native cursor only over elements that declare
 * data-cursor="Label", naming what a press will do (Open, Copy, Night…).
 * The OS cursor is never hidden. Touch devices never mount it; it steps aside
 * on keyboard use, scrolling, and when the pointer leaves the window.
 */
export function ContextCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const label = labelRef.current;
    if (!fine || !el || !label) return;

    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;
    let running = false;

    const place = () => (el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`);
    const loop = () => {
      const k = reduced ? 1 : 0.28;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      place();
      if (Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.2) {
        frame = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };
    const setActive = (on: boolean) => {
      const value = on ? "true" : "false";
      if (el.dataset.active !== value) el.dataset.active = value;
    };
    const hide = () => setActive(false);

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return hide();
      const host = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      const text = host?.dataset.cursor;
      if (!text) return hide(); // Only elements that name their action get a reticle.
      target.x = e.clientX;
      target.y = e.clientY;
      if (label.textContent !== text) label.textContent = text;
      if (el.dataset.active !== "true") {
        // Appear where the pointer is, not sliding in from the last spot.
        pos.x = target.x;
        pos.y = target.y;
        place();
        setActive(true);
        return;
      }
      if (!running) {
        running = true;
        frame = requestAnimationFrame(loop);
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("keydown", hide, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", hide);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [fine, reduced]);

  if (!fine) return null;

  return (
    <div ref={ref} className="context-cursor" data-active="false" aria-hidden>
      <span className="context-cursor-reticle" />
      <span ref={labelRef} className="context-cursor-label t-mono" />
    </div>
  );
}
