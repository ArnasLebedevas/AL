import { buildRange, type Composition } from "./range";
import { SvgPen } from "./svg-pen";
import { STILL, traceRange, traceSun } from "./trace";

export interface RangeSvg {
  viewBox: string;
  minor: string;
  major: string;
  arriving: string;
  sun: string;
}

/** The part a still shows, in units: left, top, right, bottom. */
const CROP = { wide: [-500, -740, 1740, 150], narrow: [0, -400, 530, 95] } as const;
/** The sun is one large curve, where corners would show. */
const SUN_TOLERANCE = 0.06;

/**
 * The range as SVG paths for the server HTML. The view box has two units per
 * picture unit, so whole numbers are precise enough and the markup stays small.
 */
export function rangeSvg(composition: Composition): RangeSvg {
  const range = buildRange(composition);
  const [left, top, right, bottom] = CROP[composition];
  const col = (x: number) => Math.round((x - range.left) / range.step);
  const minor = new SvgPen();
  const major = new SvgPen();
  const arriving = new SvgPen();
  const sun = new SvgPen();
  const skyline = traceRange(range, STILL, { minor, major, arriving }, col(left), col(right));
  traceSun(range, skyline, 1, sun);
  return {
    viewBox: [left, top, right - left, bottom - top].map((n) => n * 2).join(" "),
    minor: minor.path(),
    major: major.path(),
    arriving: arriving.path(),
    sun: sun.path(SUN_TOLERANCE),
  };
}
