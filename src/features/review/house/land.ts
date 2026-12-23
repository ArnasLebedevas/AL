import { lerp, polyline, type Point } from "./geometry";

/** Floor levels of the three terraces, from the lowest. */
export const LEVELS = [0, -72, -146] as const;

const FAR_LEFT: Point[] = [[-1500, 118], [-700, 106], [-430, 98], [-330, 84]];
const FAR_RIGHT: Point[] = [[290, -204], [400, -268], [540, -330], [740, -376], [1500, -396]];

/** The hill as it was found, and the same hill cut into terraces. */
const NATURAL: Point[] = [...FAR_LEFT, [-302, 30], [-276, 4], [-180, -18], [-90, -46], [10, -72], [90, -100], [200, -152], ...FAR_RIGHT];
const TERRACED: Point[] = [
  ...FAR_LEFT, [-306, 14], [-292, 0],
  [-64, 0], [-58, -2], [-54, -70], [-46, -72],
  [60, -72], [66, -74], [70, -144], [78, -146],
  [198, -146], [226, -154], ...FAR_RIGHT,
];

/** Monotone cubic: flat stretches stay flat and corners never overshoot. */
function profile(points: Point[]) {
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i];
    const after = slopes[i] ?? before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return (x: number) => {
    let i = 0;
    while (i < points.length - 2 && x > points[i + 1][0]) i++;
    const [fromX, fromY] = points[i];
    const [toX, toY] = points[i + 1];
    const width = toX - fromX;
    const t = (x - fromX) / width;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * fromY +
      (t3 - 2 * t2 + t) * width * tangents[i] +
      (3 * t2 - 2 * t3) * toY +
      (t3 - t2) * width * tangents[i + 1]
    );
  };
}

/** Points are close together only where the ground turns: the cliff and the two steps. */
const TURNS = [-318, -290, -56, 68, 220];
const columns: number[] = [];
for (let x = -900; x <= 1100; x += TURNS.some((turn) => Math.abs(x - turn) < 20) ? 5 : Math.abs(x) < 420 ? 20 : 50) columns.push(x);

const naturalAt = profile(NATURAL);
const terracedAt = profile(TERRACED);
const ground = columns.map((x) => ({ x, natural: naturalAt(x), terraced: terracedAt(x) }));

export const LAYERS = 11;
/** Deeper layers hardly feel the digging, so they are drawn once and never touched again. */
export const MOVING_LAYERS = 5;

/** One contour of the hill in section. `cut` goes from the natural slope (0) to the terraces (1). */
export function layerPath(layer: number, cut: number) {
  const depth = layer * 17 + layer * layer * 0.5;
  const reach = Math.exp(-layer * 0.42) * (layer < MOVING_LAYERS ? cut : 1);
  return polyline(
    ground.map(({ x, natural, terraced }) => {
      const wave = Math.sin(x / 74 + layer * 0.7) * Math.min(6, layer * 1.4);
      return [x, lerp(natural, terraced, reach) + depth + wave];
    }),
  );
}

export const earthPath = (cut: number) => `${layerPath(0, cut)}V700H-900Z`;
