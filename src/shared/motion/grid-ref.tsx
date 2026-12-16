"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Monogram } from "@/shared/brand/monogram";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";

/**
 * Section marker: a small monogram plus the section's square on the page map.
 * When it scrolls into view the reference "decodes", like a GPS fix settling,
 * signalling where you've arrived. Screen readers get the final text only.
 */
export function GridRef({ value, label, className }: { value: string; label: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let cancelled = false;

    const decode = (start: number) => {
      const duration = 560;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const settled = Math.floor(p * value.length);
        el.textContent = value
          .split("")
          .map((ch, i) => (i < settled ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("");
        if (p < 1) frame = requestAnimationFrame(tick);
        else el.textContent = value;
      };
      tick(start);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // Wait for anything still revealing the marker (the hero fade after the
        // intro), or the decode would play while nobody can see it.
        const revealing = document.getAnimations().filter((a) => {
          const t = (a.effect as KeyframeEffect | null)?.target;
          return a.timeline === document.timeline && a.playState === "running" && !!t?.contains(el);
        });
        Promise.allSettled(revealing.map((a) => a.finished)).then(() => {
          if (!cancelled) frame = requestAnimationFrame(decode);
        });
      },
      { threshold: 1 },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <p className={cn("t-mono flex items-center gap-2 self-start text-ink-muted", className)}>
      <Monogram className="size-3.5" strokeWidth={4.5} />
      <span className="sr-only">{`Map square ${value}: ${label}`}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {value}
      </span>
      <span aria-hidden>{label}</span>
    </p>
  );
}
