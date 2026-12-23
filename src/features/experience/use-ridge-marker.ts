"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { gsap } from "@/shared/motion/gsap";
import { useReducedMotion } from "@/shared/motion/use-reduced-motion";
import { heightOn, type Profile } from "./profile";

/** Closer than this to the ridge's right end, in px, the label moves to the marker's left. */
const LABEL_ROOM = 96;

/**
 * Moves a marker along the ridge to wherever the pointer, a finger or the
 * slider points, and reports the month there. Only x is eased; y is read off
 * the line on every frame, so the marker never leaves it.
 */
export function useRidgeMarker(profile: Profile, onMonth: (month: number | null) => void) {
  const marker = useRef<HTMLDivElement>(null);
  const position = useRef({ x: 1 });
  const on = useRef(false);
  const reduced = useReducedMotion();

  const moveTo = useCallback(
    (x: number) => {
      const el = marker.current;
      if (!el) return;
      const place = () => {
        const { x } = position.current;
        // Percentages of the marker's own box, which is the size of the ridge's.
        el.dataset.flip = String((1 - x) * el.clientWidth < LABEL_ROOM);
        el.style.transform = `translate(${x * 100}%, ${(1 - heightOn(profile, x)) * 100}%)`;
      };
      // Appears where it is asked for; travels only once it is there.
      const duration = on.current && !reduced ? 0.35 : 0;
      on.current = true;
      gsap.to(position.current, { x, duration, onUpdate: place, overwrite: true });
      if (!duration) place();
    },
    [profile, reduced],
  );

  const hide = useCallback(() => {
    on.current = false;
    onMonth(null);
  }, [onMonth]);

  const handlers = useMemo(() => {
    const point = (e: React.PointerEvent<HTMLElement>) => {
      const box = e.currentTarget.getBoundingClientRect();
      const x = gsap.utils.clamp(0, 1, (e.clientX - box.left) / box.width);
      moveTo(x);
      onMonth(Math.min(profile.span - 1, Math.floor(x * profile.span)));
    };
    return {
      onPointerDown: point,
      onPointerMove: point,
      // A lifted finger leaves the reading up; the next tap elsewhere puts it away.
      onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && hide(),
    };
  }, [profile, moveTo, onMonth, hide]);

  useEffect(() => {
    const moving = position.current;
    const away = (e: PointerEvent) => {
      if (on.current && !marker.current?.parentElement?.contains(e.target as Node)) hide();
    };
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      gsap.killTweensOf(moving);
    };
  }, [hide]);

  const showMonth = (month: number) => {
    moveTo((month + 0.5) / profile.span);
    onMonth(month);
  };

  return { marker, handlers, showMonth };
}
