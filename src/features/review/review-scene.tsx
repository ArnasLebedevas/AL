"use client";

import Lenis from "lenis";
import { useRef, useState } from "react";
import { reviewSteps } from "@/content/review";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/shared/motion/gsap";
import { nativeScroll } from "@/shared/motion/smooth-scroll";
import { House } from "./house/house";
import { ReviewNotes } from "./review-notes";
import { useHouse } from "./use-house";

const last = reviewSteps.length - 1;

// The same condition as the pinned layout in review.css. rem, so a larger
// default font size falls back to the plain layout too. The second half keeps
// phones pinned while their toolbar slides in and out.
const PINNED = `${MOTION_OK} and ((min-height: 40rem) or ((pointer: coarse) and (orientation: portrait) and (min-device-height: 46rem)))`;

/** Pinned length in steps. The last state holds a little longer than a half step before the scene lets go. */
const STEPS_LONG = last + 0.6;

interface Props {
  tools: string[];
  /** What the drawing shows, in words. */
  picture: string;
  children: React.ReactNode;
}

/**
 * The pinned review. CSS sticky holds the scene; scroll position alone decides
 * the step, so jumps and reversals can't leave it in the wrong state. Until the
 * scene runs (no JavaScript, reduced motion, or a very short window) `step` is
 * null: the house stands finished and every note is listed.
 */
export function ReviewScene({ tools, picture, children }: Props) {
  const [step, setStep] = useState<number | null>(null);
  const pinned = useRef<ScrollTrigger | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const light = useHouse(root, step);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(PINNED, () => {
        const top = () => parseFloat(getComputedStyle(pin.current!).top);
        // On the list that uses it, not the scene: a variable restyles everything beneath it.
        const steps = root.current!.querySelector<HTMLElement>(".review-steps")!;
        const sync = ({ progress }: ScrollTrigger) => {
          const at = Math.min(last, progress * STEPS_LONG);
          steps.style.setProperty("--at", at.toFixed(3));
          setStep(Math.round(at));
        };

        pinned.current = ScrollTrigger.create({
          trigger: track.current,
          start: () => `top ${top()}px`,
          end: () => `bottom ${top() + pin.current!.offsetHeight}px`,
          onUpdate: sync,
          onRefresh: sync,
        });
        sync(pinned.current);

        // On the way in, the lines run from the names into the house.
        const routes = drawing.current!.querySelector("[data-part=routes]")!;
        gsap.fromTo(
          routes,
          { "--drawn": 0 },
          {
            "--drawn": 1,
            ease: "none",
            scrollTrigger: { trigger: pin.current, start: "top 85%", end: "top 25%", scrub: 0.4 },
            // Dashes are measured again whenever a path changes, so they go once the lines are drawn.
            onUpdate() {
              routes.toggleAttribute("data-drawing", this.progress() < 1);
            },
          },
        );

        return () => {
          pinned.current = null;
          routes.removeAttribute("data-drawing");
          setStep(null);
        };
      });
    },
    { scope: root },
  );

  const goTo = (i: number) => {
    if (!pinned.current) return;
    const { start, end } = pinned.current;
    const target = Math.ceil(start + ((end - start) * i) / STEPS_LONG);
    const lenis = Lenis.get(document.documentElement);
    if (lenis) lenis.scrollTo(target);
    else window.scrollTo({ top: target, behavior: nativeScroll() });
  };

  return (
    <div
      ref={root}
      className="review shell"
      data-live={step === null ? undefined : ""}
      style={{ "--steps": STEPS_LONG } as React.CSSProperties}
    >
      <div className="review-intro">{children}</div>
      <div ref={track} className="review-track">
        <div ref={pin} className="review-pin">
          <p className="sr-only">{picture}</p>
          <div className="review-desk" aria-hidden>
            <div className="review-tools">
              {tools.map((tool, i) => (
                <span key={tool} className="review-tool" onPointerEnter={() => light(i, true)} onPointerLeave={() => light(i, false)}>
                  {tool}
                </span>
              ))}
            </div>
            <House ref={drawing} />
          </div>
          <ReviewNotes steps={reviewSteps} step={step} onPick={goTo} />
          <span className="review-exit" aria-hidden />
        </div>
      </div>
    </div>
  );
}
