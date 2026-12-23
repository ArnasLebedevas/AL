import { useLayoutEffect, useRef, type RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/shared/motion/gsap";
import { marginRun } from "@/features/ai/line-geometry";
import { type Point } from "./house/geometry";
import { createPainter, type RoutePlan } from "./house/paint";
import { TOWER_TOP } from "./house/parts";
import { planRoutes } from "./house/routes";
import { buildTimeline, draftState, stepLabel } from "./house/timeline";

/** The drawing's own size with a little air: from the tunnel to the last eaves, and from the tower's top to under the tunnel. */
const HOUSE = { left: -330, right: 213, top: TOWER_TOP - 14, bottom: 90 };
/** The least room the lines need between the names and the tower. */
const LINES = { beside: 92, above: 64 };
/** Longest one move may take, however many steps it covers. */
const LONGEST = 2.6;

const PULSE = 0.22;

/** Fits the drawing to its place, and moves it to whichever step is current. `null` is the finished house. */
export function useHouse(root: RefObject<HTMLElement | null>, step: number | null) {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const previous = useRef<number | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const find = <T extends Element>(selector: string) => root.current!.querySelector<T>(selector)!;
      const pin = find<HTMLElement>(".review-pin");
      const desk = find<HTMLElement>(".review-desk");
      const notes = find<HTMLElement>(".review-notes");
      const heading = find<HTMLElement>("h2");
      const exit = find<HTMLElement>(".review-exit");
      const svg = find<SVGSVGElement>(".house");
      const camera = find<SVGGElement>("[data-part=camera]");
      const fade = find<SVGLinearGradientElement>("[data-part=fade]");
      const names = gsap.utils.toArray<HTMLElement>(".review-tool", root.current);

      const state = draftState();
      let plan: RoutePlan | null = null;
      const paint = createPainter(svg, state, () => plan);
      timeline.current = buildTimeline(state, () => paint());

      const measure = () => {
        const box = desk.getBoundingClientRect();
        const floor = pin.getBoundingClientRect().bottom - box.top;
        const beside = notes.getBoundingClientRect().right <= box.left;
        const starts = names.map((name): Point => {
          const { left, width, bottom } = name.getBoundingClientRect();
          return [left + width / 2 - box.left, bottom - box.top + 4];
        });

        const head = starts[0][1] + (beside ? LINES.beside : LINES.above);
        const scale = Math.min(box.width / (HOUSE.right - HOUSE.left), (box.height - head) / (HOUSE.bottom - HOUSE.top));
        const x = box.width / 2 - ((HOUSE.left + HOUSE.right) / 2) * scale;
        const y = box.height - HOUSE.bottom * scale;
        const toDrawing = ([px, py]: Point): Point => [(px - x) / scale, (py - y) / scale];

        svg.removeAttribute("viewBox");
        svg.style.setProperty("--u", `${1 / scale}px`);
        camera.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);

        // The land is gone where the scene ends, or where the notes begin.
        fade.setAttribute("y1", String(toDrawing([0, box.height - (beside ? 48 : 34)])[1]));
        fade.setAttribute("y2", String(toDrawing([0, beside ? floor : box.height])[1]));

        const out: Point = beside
          ? [x - 80 * scale, floor]
          : [marginRun(heading.getBoundingClientRect().left) - box.left, floor];
        const pinLeft = box.left - pin.getBoundingClientRect().left;
        exit.style.left = `${out[0] + pinLeft}px`;
        exit.style.bottom = "0";

        plan = {
          routes: planRoutes({ starts: starts.map(toDrawing), exit: toDrawing(out), leave: beside ? "ground" : "tunnel" }),
          spread: Math.min(12, box.width / 60) / scale,
        };
        paint(true);
      };

      timeline.current.progress(1);
      measure();
      // The names are observed too: a late web font resizes them, not the box around them.
      const observer = new ResizeObserver(measure);
      [pin, desk, ...names].forEach((el) => observer.observe(el));

      return () => {
        observer.disconnect();
        timeline.current = null;
        previous.current = null;
      };
    },
    { scope: root },
  );

  useLayoutEffect(() => {
    const tl = timeline.current;
    const from = previous.current;
    previous.current = step;
    if (!tl || from === step) return;

    const target = step === null ? tl.duration() : tl.labels[stepLabel(step)];
    if (step === null || from === null) {
      tl.time(target);
      return;
    }
    const svg = root.current!.querySelector(".house")!;
    svg.setAttribute("data-moving", "");
    const move = gsap.to(tl, {
      time: target,
      duration: Math.min(LONGEST, Math.abs(target - tl.time())),
      ease: "none",
      // Kept only while something moves: parts at rest are drawn sharp in one picture.
      onComplete: () => svg.removeAttribute("data-moving"),
    });
    return () => {
      move.kill();
      svg.removeAttribute("data-moving");
    };
  }, [root, step]);

  /** Lights the lines of one tool, and sends a light down its route. */
  const light = contextSafe((tool: number, on: boolean) => {
    const part = (name: string) => root.current!.querySelector<SVGPathElement>(`[data-part="${name}"]`)!;
    part(`strands-${tool}`).toggleAttribute("data-lit", on);
    if (!on || !matchMedia(MOTION_OK).matches) return;
    const pulse = part("pulse");
    pulse.setAttribute("d", part(`route-${tool}`).getAttribute("d")!);
    gsap.fromTo(
      pulse,
      { strokeDashoffset: PULSE + 0.02 },
      { strokeDashoffset: -1.02, autoRound: false, duration: 1.1, ease: "power1.inOut", overwrite: true },
    );
  });

  return light;
}
