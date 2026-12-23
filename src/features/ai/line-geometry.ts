export interface Point {
  x: number;
  y: number;
}

/** Everything the line has to meet, in the section's own pixels. */
export interface Course {
  /** Where it comes out of the review. */
  start: Point;
  /** The depth where it goes to ground. */
  end: number;
  /** The text column; the line runs in the margins outside it. */
  left: number;
  right: number;
  /** The line must be in the margin by here, next to the heading. */
  headTop: number;
  rules: { x: number; width: number; top: number }[];
}

/** Height of the land above a rule when it is pointed at. */
const HILL = 34;
/** Height of the run above the rules' titles. */
const RUN_ABOVE = 30;
const CORNER = 56;
/** The first node sits this far into the text column, and the run starts there. */
const INSET = 4;

const n = (value: number) => Math.round(value * 10) / 10;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** The strip beside a text column that starts at `left`. */
const marginOf = (left: number) => Math.min(64, left);
/** Where the line runs in it. The review sends its line out here too, so the two meet. */
export const marginRun = (left: number) => left - marginOf(left) / 2;

/** True when the rules stand under each other, on narrow screens. */
export const isStacked = ({ rules }: Course) => rules.length > 1 && rules[1].top > rules[0].top + 8;

/** An S: straight down out of one point and straight down into another. */
const sweep = (a: Point, b: Point) => {
  const pull = (b.y - a.y) * 0.62;
  return `M${n(a.x)} ${n(a.y)}C${n(a.x)} ${n(a.y + pull)} ${n(b.x)} ${n(b.y - pull)} ${n(b.x)} ${n(b.y)}`;
};

/**
 * The run above the rules. It is ground seen from the side: nearly flat, and it
 * rises over a rule by `lift` (0 to 1). `depth` 0 is the surface, 1 the base.
 */
function surface(course: Course, lift: number[], depth = 0) {
  const base = course.rules[0].top - RUN_ABOVE;
  return (x: number) => {
    const inside = clamp01((x - course.left) / 80) * clamp01((course.right - x) / 80);
    const wave = (Math.sin(x / 83) * 3 + Math.sin(x / 31) * 1.2) * ease(inside);
    const hills = course.rules.reduce((sum, rule, i) => {
      const centre = rule.x + Math.min(rule.width, 300) / 2;
      return sum + lift[i] * Math.exp(-(((x - centre) / 92) ** 2)) * ease(inside);
    }, 0);
    return base + wave - hills * HILL * (1 - depth);
  };
}

function runPath(course: Course, y: (x: number) => number) {
  const from = course.left + INSET;
  const to = course.right - INSET;
  const steps = Math.ceil((to - from) / 10);
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const x = from + ((to - from) * i) / steps;
    d += `${i ? "L" : "M"}${n(x)} ${n(y(x))}`;
  }
  return d;
}

/** The three stretches of the line, each drawn by its own part of the scroll. */
export function buildLine(course: Course, lift: number[]) {
  const { start, end, left, right, headTop, rules } = course;
  const margin = marginOf(left);
  const west = marginRun(left);
  const east = right + margin / 2;

  if (isStacked(course)) {
    const first = rules[0].top;
    const lastTop = rules[rules.length - 1].top;
    return {
      down: `M${n(start.x)} ${n(start.y)}V${n(first)}`,
      run: `M${n(west)} ${n(first)}V${n(lastTop)}`,
      out: `M${n(west)} ${n(lastTop)}V${n(end)}`,
      nodes: rules.map(({ top }) => ({ x: west, y: top })),
    };
  }

  const y = surface(course, lift);
  const base = rules[0].top - RUN_ABOVE;
  return {
    down:
      sweep(start, { x: west, y: headTop }) +
      `V${n(base - CORNER)}C${n(west)} ${n(base - CORNER * 0.4)} ${n(west + margin * 0.2)} ${n(base)} ${n(left + INSET)} ${n(base)}`,
    run: runPath(course, y),
    out:
      `M${n(right - INSET)} ${n(base)}C${n(east - margin * 0.2)} ${n(base)} ${n(east)} ${n(base + CORNER * 0.4)} ${n(east)} ${n(base + CORNER)}` +
      `V${n(end)}`,
    nodes: rules.map((rule) => ({ x: rule.x + INSET, y: y(rule.x + INSET) })),
  };
}

/** How far along the run each rule's mark sits, 0 to 1. */
export function nodeStops(course: Course) {
  const { rules, left, right } = course;
  const first = rules[0].top;
  const length = rules[rules.length - 1].top - first;
  return rules.map((rule) => (isStacked(course) ? (rule.top - first) / length : (rule.x - left) / (right - left)));
}

/** The buried contours that show when the land is lifted. */
export const buildHills = (course: Course, lift: number[], depths: number[]) =>
  depths.map((depth) => runPath(course, surface(course, lift, depth)));
