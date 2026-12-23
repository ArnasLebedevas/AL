import type { Pen } from "./trace";

/** How far, in units, a simplified line may stray from the exact one. */
const TOLERANCE = 0.35;

type Point = [number, number];

/** Collects lines and writes them as one short SVG path, with two view box units per unit. */
export class SvgPen implements Pen {
  private strokes: Point[][] = [];
  moveTo(x: number, y: number) {
    this.strokes.push([[x, y]]);
  }
  lineTo(x: number, y: number) {
    this.strokes[this.strokes.length - 1].push([x, y]);
  }
  /** Relative whole numbers: the shortest way to write a long line. */
  path(tolerance = TOLERANCE) {
    let d = "";
    for (const stroke of this.strokes) {
      if (stroke.length < 2) continue;
      let px = 0;
      let py = 0;
      simplify(stroke, tolerance).forEach(([x, y], i) => {
        const nx = Math.round(x * 2);
        const ny = Math.round(y * 2);
        const [dx, dy] = i ? [nx - px, ny - py] : [nx, ny];
        d += `${i === 0 ? "M" : i === 1 ? "l" : dx < 0 ? "" : " "}${dx}${dy < 0 ? "" : " "}${dy}`;
        [px, py] = [nx, ny];
      });
    }
    return d;
  }
}

/** Ramer, Douglas and Peucker: drops the points a straight line already passes. */
function simplify(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const length = Math.hypot(bx - ax, by - ay);
  let worst = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    // A closed outline starts and ends in one place, so there is no line to measure from.
    const off = length < 1 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
    if (off > worst) [worst, at] = [off, i];
  }
  if (worst < tolerance) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(points.slice(at), tolerance)];
}
