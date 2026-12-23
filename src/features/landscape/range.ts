/**
 * The hero's landscape: a mountain range above a lake, drawn only with lines
 * that run across the picture from the far ridge to the near shore. Pure
 * arithmetic, no DOM, so the server's still SVG and the live canvas draw the
 * same land. The noise is seeded for that reason.
 *
 * Units are CSS pixels at the design width. The origin is the left edge of the
 * page column and the near edge of the picture; y points down, so the land lies
 * at negative y. Below the origin the lake runs on and dissolves (see REACH). CSS places the picture (see landscape.css).
 */
export type Composition = "wide" | "narrow";

export interface Placement {
  /** CSS px of the origin inside the picture. */
  x: number;
  y: number;
  /** CSS px per unit. */
  scale: number;
}

/** Across, how far away (0 is the back, 1 the front), half width, half depth, height. */
type Summit = readonly [x: number, depth: number, width: number, reach: number, height: number];

interface Plan {
  left: number;
  right: number;
  /** Distance between two points of a line. */
  step: number;
  /** Lines from back to front. */
  lines: number;
  /** Height of the farthest line. */
  back: number;
  /** Where the land ends and the lake begins, as a depth. */
  shore: number;
  /** Size of the folds in the slopes, in units. */
  fold: number;
  summits: readonly Summit[];
  sun: readonly [x: number, y: number, radius: number];
}

const PLANS: Record<Composition, Plan> = {
  wide: {
    left: -684, right: 1920, step: 4, lines: 50, back: -318, shore: 0.62, fold: 200,
    summits: [
      [925, 0.27, 205, 0.19, 346], [1125, 0.2, 130, 0.12, 212], [1360, 0.15, 200, 0.13, 236], [1590, 0.3, 210, 0.17, 216],
      [1840, 0.18, 200, 0.13, 200], [380, 0.16, 190, 0.12, 74], [60, 0.3, 200, 0.16, 58], [-420, 0.2, 240, 0.14, 84],
      [1230, 0.43, 160, 0.08, 56], [700, 0.45, 150, 0.08, 34],
    ],
    sun: [690, -392, 50],
  },
  narrow: {
    left: -30, right: 580, step: 2.5, lines: 34, back: -196, shore: 0.62, fold: 92,
    summits: [
      [232, 0.27, 92, 0.19, 132], [320, 0.2, 60, 0.12, 82], [430, 0.15, 90, 0.13, 100], [540, 0.3, 90, 0.17, 96],
      [20, 0.17, 80, 0.12, 62], [150, 0.44, 80, 0.08, 20], [350, 0.43, 80, 0.08, 26],
    ],
    sun: [112, -226, 23],
  },
};

/** The last depth that is drawn: the water goes on past the picture and thins out. */
export const REACH = 1.32;
const SEED = 1;
const DEPTHS = 80;

export interface Range {
  composition: Composition;
  left: number;
  step: number;
  cols: number;
  lines: number;
  back: number;
  shore: number;
  sun: readonly [x: number, y: number, radius: number];
  /** How far the range stands above the lake, per column. The water mirrors it. */
  skyline: Float32Array;
  noise: Noise;
  /** Heights, one row of `cols` per depth sample. */
  heights: Float32Array;
}

export function buildRange(composition: Composition): Range {
  const { left, right, step, lines, back, shore, fold, summits, sun } = PLANS[composition];
  const cols = Math.round((right - left) / step) + 1;
  const noise = gradientNoise(SEED);
  const heights = new Float32Array(cols * (DEPTHS + 1));
  for (let j = 0, k = 0; j <= DEPTHS; j++) {
    const depth = j / DEPTHS;
    for (let i = 0; i < cols; i++, k++) {
      const x = left + i * step;
      const u = x / fold;
      const v = depth * 5;
      // Shifting the ground sideways first bends straight ridges into spurs.
      const bent = x + noise(u * 0.9 + 11, v * 0.8) * fold * 0.32;
      let height = 0;
      for (const [cx, at, width, reach, top] of summits) {
        const along = (depth - at) / reach;
        if (along * along > 9) continue; // Too far to matter, and most of them are.
        const across = Math.abs(bent - cx) / width;
        // Pointed tops and long feet: a mountain, not a bump.
        height += (top * Math.exp(-along * along)) / (1 + across ** 1.5 * 2.1 + across ** 4);
      }
      const spurs = 1 - Math.abs(noise(u * 1.5 + 3, v * 1.1 + 8)) * 1.25;
      const rock = 1 - Math.abs(noise(u * 3.4 + 21, v * 2.3)) * 1.1;
      const slope = height * (0.6 + 0.34 * spurs + 0.13 * rock);
      const land = smooth((shore + 0.02 + noise(u * 0.7, 40) * 0.05 - depth) / 0.2);
      heights[k] = slope * land;
    }
  }
  const range: Range = { composition, left, step, cols, lines, back, shore, sun, noise, heights, skyline: new Float32Array(cols) };
  const lake = groundAt(range, shore);
  for (let j = 0; j <= DEPTHS; j++) {
    const ground = groundAt(range, j / DEPTHS);
    for (let i = 0; i < cols; i++) range.skyline[i] = Math.max(range.skyline[i], lake - ground + heights[j * cols + i]);
  }
  return range;
}

/** Height of the land under one line, in units. */
export function heightAt(range: Range, col: number, depth: number): number {
  const at = Math.min(depth, 1) * DEPTHS;
  const j = Math.min(Math.floor(at), DEPTHS - 1);
  const a = range.heights[j * range.cols + col];
  return a + (range.heights[(j + 1) * range.cols + col] - a) * (at - j);
}

/** Where a line at this depth lies on level ground: nearer lines are further apart. */
export const groundAt = (range: Range, depth: number) => range.back * (1 - depth ** 1.45);

export const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export type Noise = (x: number, y: number) => number;


export function gradientNoise(seed: number): Noise {
  let a = seed >>> 0;
  const random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const slopes = new Float32Array(64 * 64 * 2);
  for (let i = 0; i < slopes.length; i += 2) {
    const angle = random() * Math.PI * 2;
    slopes[i] = Math.cos(angle);
    slopes[i + 1] = Math.sin(angle);
  }
  const corner = (ix: number, iy: number, fx: number, fy: number) => {
    const k = ((iy & 63) * 64 + (ix & 63)) * 2;
    return slopes[k] * fx + slopes[k + 1] * fy;
  };
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = x - i;
    const fy = y - j;
    const u = ease(fx);
    const upper = corner(i, j, fx, fy) * (1 - u) + corner(i + 1, j, fx - 1, fy) * u;
    const lower = corner(i, j + 1, fx, fy - 1) * (1 - u) + corner(i + 1, j + 1, fx - 1, fy - 1) * u;
    return upper + (lower - upper) * ease(fy);
  };
}

