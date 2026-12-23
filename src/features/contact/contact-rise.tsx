"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/shared/motion/gsap";

const STEPS = 64;
const WAVE = Array.from({ length: STEPS + 1 }, (_, i) => {
  const x = i / STEPS;
  const y = 42 + Math.sin(x * 8.4 + 0.6) * 28 + Math.sin(x * 19 + 2) * 12;
  return `${(x * 100).toFixed(2)}% ${y.toFixed(1)}%`;
});
const SWELL = `polygon(${WAVE.join(", ")}, 100% 100%, 0% 100%)`;

/** The last wave of the ground: it swells over the photo's bottom edge, then sinks to a low hill as the band arrives. */
export function ContactRise() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        ref.current,
        { scaleY: 1, xPercent: -4 },
        {
          scaleY: 0.42,
          xPercent: 4,
          ease: "power1.inOut",
          // clamp(): on a very tall screen the page ends before the band gets this high.
          scrollTrigger: { trigger: ref.current!.parentElement, start: "top bottom", end: "clamp(top 45%)", scrub: true },
        },
      );
    });
  });

  return (
    <div ref={ref} className="contact-rise" aria-hidden>
      <span style={{ clipPath: SWELL }} />
      <span style={{ clipPath: SWELL }} />
    </div>
  );
}
