"use client";

import { useEffect, useRef } from "react";
import { Monogram } from "@/shared/brand/monogram";

/**
 * First-visit intro: the monogram is surveyed stroke by stroke, then flies
 * into the header logo's exact spot. The whole sequence is CSS (motion.css)
 * so it can't wait on hydration; this component only lets visitors skip it
 * and tidies up once it has played. It is hidden unless the head script set
 * data-intro="play" (first visit this session, motion allowed).
 *
 * "done" (played out) keeps the hero's delay so nothing jumps; "skip" (any
 * input while it's still on screen) drops it so the hero catches up at once.
 */
export function IntroMonogram() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const intro = ref.current;
    if (root.dataset.intro !== "play" || !intro) return;

    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const end = (state: "done" | "skip") => {
      root.dataset.intro = state;
      cleanup();
    };
    // Hydration can land after the CSS has already finished; then input isn't a skip.
    const skip = () => end(getComputedStyle(intro).visibility === "hidden" ? "done" : "skip");
    const onEnd = (e: AnimationEvent) => e.animationName === "gone" && end("done");
    const timer = window.setTimeout(() => end("done"), 1500);
    intro.addEventListener("animationend", onEnd);
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));
    function cleanup() {
      window.clearTimeout(timer);
      intro!.removeEventListener("animationend", onEnd);
      events.forEach((e) => window.removeEventListener(e, skip));
    }
    return cleanup;
  }, []);

  return (
    <div ref={ref} className="intro" aria-hidden>
      <div className="intro-bar shell">
        <div className="intro-mark">
          <Monogram className="size-full" />
        </div>
      </div>
    </div>
  );
}
