/**
 * Adapted from React Bits "Variable Proximity" (https://reactbits.dev/text-animations/variable-proximity),
 * MIT + Commons Clause. See THIRD_PARTY_NOTICES.md.
 * Rebuilt on GSAP's ticker, with the width of every letter held so the line never moves.
 */
import { gsap } from "@/shared/motion/gsap";

const REST = { wdth: 66, wght: 760 };
const NEAR = { wdth: 84, wght: 330 };
/** How far a letter under the pointer lifts, in em. */
const LIFT = 0.07;

/**
 * The ground gives way under the pointer: letters near it thin out, open up and rise.
 * Call inside useGSAP, which reverts the rise.
 */
export function letterField(line: HTMLElement, letters: HTMLElement[]) {
  const levels = letters.map(() => 0);
  let centres: number[] = [];
  let pointer: number | null = null;
  let size = 0;
  let running = false;

  // Measured on entry rather than on load, so fonts and layout have settled.
  const measure = () => {
    size = parseFloat(getComputedStyle(line).fontSize);
    const widths = letters.map((l) => l.getBoundingClientRect().width);
    const left = line.getBoundingClientRect().left;
    let x = 0;
    centres = widths.map((w) => (x += w) - w / 2 + left);
    letters.forEach((l, i) => (l.style.width = `${widths[i] / size}em`));
  };

  const tick = (_: number, delta: number) => {
    const reach = line.offsetWidth * 0.15;
    const ease = 1 - Math.exp(-delta / 90);
    let moving = false;
    letters.forEach((letter, i) => {
      const near = pointer === null ? 0 : Math.max(0, 1 - Math.abs(pointer - centres[i]) / reach);
      const goal = near * near * (3 - 2 * near);
      if (levels[i] === goal) return;
      const next = levels[i] + (goal - levels[i]) * ease;
      levels[i] = Math.abs(goal - next) < 0.004 ? goal : next;
      moving = true;
      const mix = (a: number, b: number) => (a + (b - a) * levels[i]).toFixed(1);
      letter.style.fontVariationSettings = levels[i]
        ? `"wdth" ${mix(REST.wdth, NEAR.wdth)}, "wght" ${mix(REST.wght, NEAR.wght)}`
        : "";
      gsap.set(letter, { y: -LIFT * size * levels[i] });
    });
    if (moving) return;
    gsap.ticker.remove(tick);
    running = false;
    if (pointer === null) letters.forEach((l) => (l.style.width = ""));
  };

  const wake = () => {
    if (running) return;
    running = true;
    gsap.ticker.add(tick);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (pointer === null && levels.every((l) => l === 0)) measure();
    pointer = e.clientX;
    wake();
  };
  const leave = () => {
    pointer = null;
    wake();
  };

  line.addEventListener("pointermove", move, { passive: true });
  line.addEventListener("pointerleave", leave);
  return () => {
    line.removeEventListener("pointermove", move);
    line.removeEventListener("pointerleave", leave);
    gsap.ticker.remove(tick);
    letters.forEach((l) => Object.assign(l.style, { width: "", fontVariationSettings: "" }));
  };
}
