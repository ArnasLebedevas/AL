/** Drawing units: 1 is about one pixel on a laptop. x runs right, y runs down, and y 0 is the lowest floor. */
export type Point = readonly [x: number, y: number];

export const round = (value: number) => Math.round(value * 10) / 10;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export const polyline = (points: readonly Point[]) => `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`;
export const polygon = (points: readonly Point[]) => `${polyline(points)}Z`;

/** A curve that bends at the points and passes through the middles between them, so few points still look smooth. */
export function smoothLine(points: readonly Point[]) {
  let d = `M${round(points[0][0])} ${round(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nextX, nextY] = points[i + 1];
    d += `Q${round(x)} ${round(y)} ${round((x + nextX) / 2)} ${round((y + nextY) / 2)}`;
  }
  const [endX, endY] = points[points.length - 1];
  return `${d}L${round(endX)} ${round(endY)}`;
}

/** Catmull-Rom: a loose curve through every point. */
export function spline(points: readonly Point[], perSpan = 16): Point[] {
  const curve: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const before = points[i - 1] ?? points[i];
    const from = points[i];
    const to = points[i + 1];
    const after = points[i + 2] ?? to;
    for (let step = 0; step < perSpan; step++) {
      const t = step / perSpan;
      const at = (axis: 0 | 1) =>
        0.5 *
        (2 * from[axis] +
          (to[axis] - before[axis]) * t +
          (2 * before[axis] - 5 * from[axis] + 4 * to[axis] - after[axis]) * t ** 2 +
          (3 * from[axis] - before[axis] - 3 * to[axis] + after[axis]) * t ** 3);
      curve.push([at(0), at(1)]);
    }
  }
  return [...curve, points[points.length - 1]];
}

/** An S that leaves one point and enters the other straight down. */
export function plunge(from: Point, to: Point, pull = 0.55, steps = 24): Point[] {
  const drop = to[1] - from[1];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    return [
      from[0] * (u ** 3 + 3 * u * u * t) + to[0] * (3 * u * t * t + t ** 3),
      from[1] * u ** 3 + 3 * u * u * t * (from[1] + drop * pull) + 3 * u * t * t * (to[1] - drop * pull) + to[1] * t ** 3,
    ];
  });
}

/** The same line in `count` equal strides, so any two lines can be blended point by point. */
export function resample(points: readonly Point[], count: number): Point[] {
  const travelled = [0];
  for (let i = 1; i < points.length; i++) {
    travelled.push(travelled[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const length = travelled[travelled.length - 1];
  let span = 1;
  return Array.from({ length: count }, (_, i) => {
    const target = (length * i) / (count - 1);
    while (span < points.length - 1 && travelled[span] < target) span++;
    const t = (target - travelled[span - 1]) / (travelled[span] - travelled[span - 1] || 1);
    return [lerp(points[span - 1][0], points[span][0], t), lerp(points[span - 1][1], points[span][1], t)];
  });
}
