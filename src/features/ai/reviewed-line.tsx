"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, onArrival, ScrollTrigger, useGSAP } from "@/shared/motion/gsap";
import { buildHills, buildLine, isStacked, nodeStops, type Course } from "./line-geometry";

/** How far the line goes into the first layer before it stops. */
const INTO_ROCK = 14;
const DEPTHS = [0.28, 0.54, 0.78];

/**
 * One line leaves the house in the review, passes every rule and goes to ground at the
 * next section. The scroll draws it; pointing at a rule lifts the land above it.
 */
export function ReviewedLine({ count }: { count: number }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const svg = svgRef.current!;
      const section = svg.closest("section")!;
      const track = document.querySelector<HTMLElement>(".review-track")!;
      const pin = track.querySelector<HTMLElement>(".review-pin")!;
      const desk = track.querySelector<HTMLElement>(".review-desk")!;
      const exit = track.querySelector<HTMLElement>(".review-exit")!;
      const head = section.querySelector<HTMLElement>(".ai-head")!;
      const list = section.querySelector<HTMLElement>(".ai-rules")!;
      // The top layer of the skills section, or the end of this one if it is ever gone.
      const stratum = document.querySelector<HTMLElement>(".strata") ?? section;
      const rules = gsap.utils.toArray<HTMLElement>(".ai-rule", section);
      const paths = {
        down: svg.querySelector<SVGPathElement>("[data-part=down]")!,
        run: svg.querySelector<SVGPathElement>("[data-part=run]")!,
        out: svg.querySelector<SVGPathElement>("[data-part=out]")!,
      };
      const hills = gsap.utils.toArray<SVGPathElement>(".ai-hill", svg);
      const nodes = gsap.utils.toArray<SVGGElement>(".ai-node:not([data-end])", svg);
      const endNode = svg.querySelector<SVGGElement>(".ai-node[data-end]")!;

      const lift = rules.map(() => 0);
      let course: Course;

      const measure = (): Course => {
        const origin = section.getBoundingClientRect();
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { left: r.left - origin.left, right: r.right - origin.left, top: r.top - origin.top, width: r.width };
        };
        const text = box(head);
        const mark = exit.getBoundingClientRect();
        // The scene may be held by the scroll right now: this is where it comes to rest.
        const rest = track.getBoundingClientRect().bottom - origin.top - (pin.getBoundingClientRect().bottom - mark.bottom);
        const stacked = rules.length > 1 && rules[1].offsetTop > rules[0].offsetTop + 8;
        return {
          start: { x: mark.left - origin.left, y: rest },
          end: stratum === section ? origin.height : box(stratum).top + INTO_ROCK,
          left: text.left,
          right: text.right,
          headTop: text.top,
          rules: rules.map((rule) => {
            const r = box(rule);
            // Not where the arrival is still holding it.
            const top = r.top - Number(gsap.getProperty(rule, "y"));
            const title = rule.firstElementChild!.getBoundingClientRect();
            return { x: r.left, width: r.width, top: stacked ? top + title.height / 2 : top };
          }),
        };
      };

      const drawRun = () => {
        const line = buildLine(course, lift);
        paths.run.setAttribute("d", line.run);
        nodes.forEach((node, i) => node.setAttribute("transform", `translate(${line.nodes[i].x} ${line.nodes[i].y})`));
        return line;
      };
      const drawHills = () => {
        if (isStacked(course)) return;
        const shapes = buildHills(course, lift, DEPTHS);
        hills.forEach((hill, i) => hill.setAttribute("d", shapes[i]));
      };
      const draw = () => {
        course = measure();
        const line = drawRun();
        paths.down.setAttribute("d", line.down);
        paths.out.setAttribute("d", line.out);
        const end = paths.out.getPointAtLength(paths.out.getTotalLength());
        endNode.setAttribute("transform", `translate(${end.x} ${end.y})`);
        drawHills();
      };

      draw();
      const observer = new ResizeObserver(draw);
      [section, stratum, desk, pin, ...rules].forEach((el) => observer.observe(el));

      gsap.matchMedia().add(MOTION_OK, () => {
        svg.dataset.drawing = "";
        const drawn = (path: SVGPathElement, scrollTrigger: ScrollTrigger.Vars, onUpdate?: (this: gsap.core.Tween) => void) =>
          gsap.fromTo(
            path,
            { strokeDashoffset: 1 },
            // GSAP rounds pixel values to whole numbers, and a whole line is only 1 long.
            { strokeDashoffset: 0, ease: "none", autoRound: false, onUpdate, scrollTrigger: { scrub: 0.4, ...scrollTrigger } },
          );

        // The section reaches the window's edge at the moment the scene is let go.
        drawn(paths.down, { trigger: section, start: "top bottom", endTrigger: list, end: "top 80%" });
        drawn(
          paths.run,
          {
            trigger: list,
            start: "top 80%",
            end: () => (isStacked(course) ? "bottom 70%" : "top 48%"),
            invalidateOnRefresh: true,
          },
          // A rule's mark appears when the line gets there. `this`, because the
          // first update comes before gsap.fromTo has returned the tween.
          function () {
            const stops = nodeStops(course);
            const at = this.progress();
            nodes.forEach((node, i) => node.toggleAttribute("data-met", at > 0 && at >= stops[i]));
          },
        );
        drawn(
          paths.out,
          {
            trigger: list,
            start: () => (isStacked(course) ? "bottom 70%" : "top 48%"),
            endTrigger: stratum,
            end: () => (stratum === section ? "bottom 62%" : "top 62%"),
            invalidateOnRefresh: true,
          },
          function () {
            endNode.toggleAttribute("data-met", this.progress() > 0.98);
          },
        );
        return () => delete svg.dataset.drawing;
      });

      // The text drops from the line, left to right, as the line passes over it.
      onArrival(
        list,
        (tl) => tl.from(rules, { clipPath: "inset(0% 0% 100% 0%)", y: -18, duration: 0.9, stagger: 0.14, clearProps: "clipPath,transform" }),
        "top 76%",
      );

      const raise = contextSafe!((i: number, to: number) => {
        if (isStacked(course)) return;
        gsap.to(lift, {
          [i]: to,
          duration: matchMedia(MOTION_OK).matches ? (to ? 0.7 : 0.9) : 0,
          ease: to ? "back.out(1.8)" : "power3.out",
          onUpdate: () => {
            drawRun();
            drawHills();
          },
        });
        gsap.to(hills, { opacity: to ? 0.7 : 0, duration: 0.4, overwrite: true });
      });
      const events = new AbortController();
      rules.forEach((rule, i) => {
        rule.addEventListener("pointerenter", () => raise(i, 1), { signal: events.signal });
        rule.addEventListener("pointerleave", () => raise(i, 0), { signal: events.signal });
      });

      return () => {
        observer.disconnect();
        events.abort();
      };
    },
    { scope: svgRef },
  );

  return (
    <svg ref={svgRef} className="ai-line" aria-hidden>
      {DEPTHS.map((depth) => (
        <path key={depth} className="ai-hill" />
      ))}
      <path data-part="down" pathLength={1} />
      <path data-part="run" pathLength={1} />
      <path data-part="out" pathLength={1} />
      {Array.from({ length: count }, (_, i) => (
        <g key={i} className="ai-node">
          <circle r="5" />
        </g>
      ))}
      <g className="ai-node" data-end>
        <circle r="5" />
      </g>
    </svg>
  );
}
