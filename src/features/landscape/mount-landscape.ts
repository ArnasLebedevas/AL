import { gsap } from "@/shared/motion/gsap";
import { buildRange, type Composition, type Placement, type Range } from "./range";
import { RangeCanvas, type RangeColors } from "./range-canvas";
import { STILL } from "./trace";

/** Line spacings per second. */
const DRIFT = 0.22;
const INTRO_SECONDS = 1.6;
/** The slow drift needs no more than this; pointer, rings, scroll and intro run at full rate. */
const IDLE_FRAME = 1 / 31;
/** Holding the pointer down gathers the swell to this height; letting go sends it out as a ring. */
const PRESSED = 1.7;

/**
 * Brings the still range to life. `map` is the positioned box around the canvas
 * and the still SVGs. Sets data-live on it once the first frame is drawn, which
 * hides the SVG. Returns a cleanup function.
 */
export function mountLandscape(map: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const root = document.documentElement;
  const playIntro = root.dataset.intro === "play";
  const ranges: Partial<Record<Composition, Range>> = {};
  const state = { intro: playIntro ? 0 : 1, sunk: 0, drift: STILL.drift, x: 0, y: 0, strength: 0 };
  let live: RangeCanvas | null = null;
  let visible = true;
  let stale = true;
  let last = 0;
  /** The lake's clock starts with the first frame, where the still one stands. */
  let began: number | null = null;
  /** Where the picture starts on the page. */
  let top = 0;

  const intro: gsap.core.Tween = gsap.to(state, { intro: 1, duration: INTRO_SECONDS, ease: "power2.inOut", paused: true });
  let hill: gsap.core.Tween | null = null;
  const follow = {
    x: gsap.quickTo(state, "x", { duration: 0.45, ease: "power3" }),
    y: gsap.quickTo(state, "y", { duration: 0.45, ease: "power3" }),
  };

  const draw = (time: number) => {
    if (!live) return;
    const { x, y, strength } = state;
    began ??= time;
    stale = live.render(time, { rise: state.intro * (1 - state.sunk), drift: state.drift, time: time - began, pointer: { x, y, height: strength } });
    last = time;
    if ("live" in map.dataset) return;

    // After a slow start the still range may already show: carry on from it, never flatten it again.
    const late = getComputedStyle(measure(map).still).opacity !== "0";
    if (late) canvas.style.transition = "none"; // The still hides at once, so the canvas may not fade in behind it.
    map.dataset.live = "";
    if (state.intro === 1) return;
    if (late) {
      intro.progress(1);
      draw(time);
    } else intro.play();
  };

  /** Fits the live range over the still one, which CSS has already chosen and placed. */
  const layout = () => {
    const { composition, place } = measure(map);
    const range = (ranges[composition] ??= buildRange(composition));
    live ??= new RangeCanvas(canvas, range, readColors(map));
    live.range = range;
    top = map.getBoundingClientRect().top + window.scrollY;
    live.resize(map.clientWidth, map.clientHeight, place);
    draw(gsap.ticker.time); // In the same task as the resize, so no blank or stretched picture is ever painted.
  };

  const tick = (time: number, delta: number) => {
    if (!visible || document.hidden || !live) return;
    // As the picture scrolls away its land sinks; the career ridge then rises out of the next flat line.
    const sunk = gsap.parseEase("sine.inOut")(gsap.utils.clamp(0, 1, ((window.scrollY - top) / map.offsetHeight - 0.15) / 0.8));
    if (sunk !== state.sunk) stale = true;
    state.sunk = sunk;
    if (!intro.isActive()) state.drift += (DRIFT * Math.min(delta, 50)) / 1000;
    const busy = stale || intro.isActive() || hill?.isActive();
    if (!busy && time - last < IDLE_FRAME) return;
    draw(time);
  };

  const point = (e: PointerEvent) => {
    const box = map.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top] as const;
  };
  const raise = (strength: number, ease = "power2.out") => {
    hill?.kill();
    hill = gsap.to(state, { strength, duration: strength ? 0.5 : 0.8, ease });
  };
  const listeners = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(name: K, run: (e: HTMLElementEventMap[K]) => void) =>
    map.addEventListener(name, run, { passive: true, signal: listeners.signal });

  on("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const [x, y] = point(e);
    if (state.strength < 0.02) {
      follow.x(x, x); // Rise under the pointer instead of sliding in from the last spot.
      follow.y(y, y);
      raise(1);
    } else {
      follow.x(x);
      follow.y(y);
    }
    stale = true;
  });
  on("pointerleave", () => raise(0));
  on("pointerdown", (e) => e.pointerType !== "touch" && raise(PRESSED));
  on("pointerup", (e) => e.pointerType !== "touch" && raise(1, "elastic.out(1, 0.45)"));
  on("click", (e) => {
    const box = map.getBoundingClientRect();
    live?.ring(e.clientX - box.left, e.clientY - box.top, gsap.ticker.time);
    stale = true;
  });
  for (const name of ["pointerdown", "keydown", "wheel", "touchstart"] as const) {
    window.addEventListener(name, () => intro.timeScale(5), { passive: true, once: true, signal: listeners.signal });
  }
  const resize = new ResizeObserver(layout);
  resize.observe(map);
  const sight = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  sight.observe(map);
  const theme = new MutationObserver(() => {
    if (live) live.colors = readColors(map);
    draw(gsap.ticker.time); // At once, so the theme reveal already uncovers the new colours.
  });
  theme.observe(root, { attributeFilter: ["data-theme"] });
  gsap.ticker.add(tick);
  // The CSS half of the intro (still map, header mark) is over by then.
  const settled = gsap.delayedCall(1.6, () => (root.dataset.intro = "done"));

  return () => {
    listeners.abort();
    gsap.ticker.remove(tick);
    settled.kill();
    gsap.killTweensOf(state);
    [resize, sight, theme].forEach((observer) => observer.disconnect());
    delete map.dataset.live;
  };
}

/** Reads the position of the still picture on screen, so its CSS is the only place that decides it. */
function measure(map: HTMLElement): { still: SVGSVGElement; composition: Composition; place: Placement } {
  const stills = [...map.querySelectorAll<SVGSVGElement>(".landscape-still")];
  const still = stills.find((svg) => svg.getClientRects().length > 0) ?? stills[0];
  const box = still.getBoundingClientRect();
  const outer = map.getBoundingClientRect();
  const view = still.viewBox.baseVal; // Two per picture unit.
  const scale = (box.width / view.width) * 2;
  return {
    still,
    composition: still.dataset.composition as Composition,
    place: { x: box.left - outer.left - (view.x / 2) * scale, y: box.top - outer.top - (view.y / 2) * scale, scale },
  };
}

/** Colours come from the palette's custom properties, so both themes follow the site. */
function readColors(el: HTMLElement): RangeColors {
  const style = getComputedStyle(el);
  return { line: style.getPropertyValue("--ink").trim(), accent: style.getPropertyValue("--accent").trim() };
}
