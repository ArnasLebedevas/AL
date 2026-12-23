"use client";

import { useRef } from "react";
import { gsap, onArrival, useGSAP } from "@/shared/motion/gsap";

/**
 * The range is drawn across the page first. Then the photo spreads out from the
 * person until it meets the drawing. The text is uncovered downwards, in reading order.
 */
export function AboutMotion({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const [scene] = q(".about-scene") as HTMLElement[];
      const [text] = q(".about-text") as HTMLElement[];

      onArrival(
        scene,
        (tl) => {
          tl.fromTo(q(".about-range"), { clipPath: "inset(0% 60% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "power2.inOut", clearProps: "clipPath" })
            .fromTo(q(".about-photo"), { "--shown": 0 }, { "--shown": 1, duration: 1.7, ease: "power1.inOut", clearProps: "--shown" }, 0.8);
        },
        "top 70%",
      );

      onArrival(text, (tl) => {
        const shut = "inset(0% 0% 100% 0%)";
        const open = "inset(0% 0% 0% 0%)";
        // One number per side, or the browser shortens the value and GSAP can't match it up.
        tl.fromTo(q("h2"), { yPercent: 60, clipPath: shut }, { yPercent: 0, clipPath: "inset(0% 0% -10% 0%)" })
          .fromTo(q(".about-story p"), { clipPath: shut }, { clipPath: open, duration: 0.6, ease: "power1.inOut", stagger: 0.12 }, 0.1)
          .fromTo(q(".about-fact"), { "--drawn": 0 }, { "--drawn": 1, duration: 0.8, stagger: 0.09 }, 0.35)
          .fromTo(q(".about-fact > *"), { clipPath: shut }, { clipPath: open, duration: 0.4, stagger: 0.045 }, 0.4);
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="about-inner">
      {children}
    </div>
  );
}
