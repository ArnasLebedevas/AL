"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/shared/motion/gsap";
import { heightOn, UNIT, type Profile } from "./profile";

/** The least scroll distance, in px, the rise is spread over on short screens. */
const MIN_RISE = 220;
const FLAT = 0.001;
const DRAW = 1.7;

/** The clock time at which a sine.inOut tween is `progress` of the way through. */
const sineTime = (progress: number) => Math.acos(1 - 2 * progress) / Math.PI;

/**
 * 1. Scrubbed: the ground rises out of a flat line, deeper layers a little later.
 * 2. Once: the accent line is drawn along the ridge, and as it reaches each role
 *    a pin lands, stands up, and sends its shaft down to that role.
 * The markup is the finished state, and it stays that way if the ridge has
 * already been on screen when this runs.
 */
export function useCareerMotion(root: RefObject<HTMLDivElement | null>, profile: Profile) {
  useGSAP(
    () => {
      const stage = root.current;
      const sky = stage?.querySelector<HTMLElement>(".career-sky");
      const ridge = stage?.querySelector<HTMLElement>(".ridge");
      if (!stage || !sky || !ridge) return;
      const all = gsap.utils.selector(stage);

      gsap.matchMedia().add({ motion: MOTION_OK, columns: "(min-width: 75rem)" }, ({ conditions }) => {
        if (!conditions?.motion || sky.getBoundingClientRect().bottom < window.innerHeight) return;

        // Where the flat line has come fully into view.
        const riseFrom = () => Math.max(window.innerHeight - sky.offsetHeight, MIN_RISE);
        const rise = gsap.timeline({
          defaults: { ease: "sine.inOut", duration: 1 },
          scrollTrigger: {
            trigger: stage,
            // Rising as it enters, so there is never an empty screen between the hero and the ridge.
            start: "top bottom",
            end: "top 25%",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
        rise.from(all(".ridge-rise"), { scaleY: FLAT, svgOrigin: `0 ${UNIT}` }, 0);
        all<HTMLElement>(".ridge-pin").forEach((pin) => {
          // A pin's box is as tall as the ridge, so a percentage of it is the same mapping.
          rise.from(pin, { yPercent: 100 - parseFloat(pin.style.top) }, 0);
        });
        all<SVGPathElement>(".ridge-depth").forEach((line, i) => {
          const base = Number(line.dataset.base);
          rise.from(line, { scaleY: FLAT, y: UNIT - base, svgOrigin: `0 ${base}` }, 0.05 * (i + 1));
        });

        // The marker reads the finished line, so it waits until the ridge is up.
        rise.set(stage, { attr: { "data-risen": "false" } }, 0).set(stage, { attr: { "data-risen": "true" } }, 1);

        const box = ridge.getBoundingClientRect();
        const bleed = box.left / box.width;
        const reach = 1 + 2 * bleed;
        const draw = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: () => `top ${riseFrom() * 0.6}px`,
            once: true,
          },
        });
        draw.fromTo(
          all(".ridge-front"),
          { attr: { width: UNIT * (1 - bleed) } },
          { attr: { width: UNIT * (2 + bleed) }, duration: DRAW, ease: "sine.inOut" },
          0,
        );
        // Open it past any screen edge, so a later resize cannot uncover an undrawn end.
        draw.set(all(".ridge-front"), { attr: { width: UNIT * 3 } }, DRAW);

        const shafts = all(".ridge-shaft");
        const roles = all(".role");
        all<HTMLElement>(".ridge-pin").forEach((pin, i) => {
          const part = gsap.utils.selector(pin);
          const role = profile.roles[i];
          const x = role?.x ?? 1;
          const lands = DRAW * sineTime((x + bleed) / reach);

          draw
            .from(part(".ridge-dot"), { y: -72, duration: 0.32, ease: "power2.in" }, lands - 0.32)
            .from(part(".ridge-dot"), { autoAlpha: 0, duration: 0.12, ease: "none" }, lands - 0.32)
            .from(part(".ridge-stem"), { scaleY: 0, duration: 0.6, ease: "back.out(2.4)" }, lands)
            .from(
              part(".ridge-label"),
              { clipPath: "inset(100% -8px 0% -8px)", yPercent: 60, duration: 0.6, clearProps: "clipPath" },
              lands + 0.08,
            );
          if (!role || !conditions.columns) return;

          const top = (1 - heightOn(profile, x)) * UNIT;
          const [upper, lower] = [shafts[i].querySelector(".ridge-shaft-upper"), shafts[i].querySelector(".ridge-shaft-lower")];
          draw
            .from(upper, { scaleY: 0, svgOrigin: `0 ${top}`, duration: 0.45, ease: "power1.in" }, lands)
            .from(lower, { scaleY: 0, svgOrigin: `0 ${UNIT}`, duration: 0.3, ease: "none" }, lands + 0.45)
            .from(
              roles[i],
              { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "power2.inOut", clearProps: "clipPath" },
              lands + 0.6,
            );
        });

        // Each drill core comes up out of the ground, its technologies right behind it.
        all<HTMLElement>(".stack").forEach((stack) => {
          const part = gsap.utils.selector(stack);
          gsap
            .timeline({ scrollTrigger: { trigger: stack, start: "top 88%", once: true } })
            .from(part(".stack-layer"), { "--core": 0, duration: 0.5, ease: "power2.out", stagger: 0.12 }, 0)
            .from(part(".stack-tech"), { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.035 }, 0.1);
        });

        const finish = () => draw.progress(1);
        stage.addEventListener("focusin", finish);

        if (!conditions.columns) {
          all<HTMLElement>(".role-rule").forEach((rule) => {
            gsap.from(rule, { scaleX: 0, duration: 1.1, scrollTrigger: { trigger: rule, start: "top 85%", once: true } });
          });
        }
        return () => stage.removeEventListener("focusin", finish);
      });
    },
    { scope: root, dependencies: [profile] },
  );
}
