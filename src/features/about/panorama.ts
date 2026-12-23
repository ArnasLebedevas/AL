import { gradientNoise } from "../landscape/range";
import { SvgPen } from "../landscape/svg-pen";

/**
 * The mountains of the About photo, carried on as drawn lines on both sides of
 * it. Units: the photo is 500 wide and 625 high, with the origin at its top left.
 */
const PHOTO = { width: 500, height: 625 };
/** How far the drawing runs past the photo's left edge, and where it ends on the right. */
const LEFT = -1700;
const RIGHT = 800;
const STEP = 4;
const LINES = 15;
/** Height of the farthest line where the land is flat. */
const PLAIN = 508;

/** The skyline as it stands in the photo: x, y. Behind the person it is a guess. */
const SKYLINE = [
  [0, 299], [25, 297], [50, 303], [69, 306], [100, 309], [125, 304], [148, 311], [166, 313], [190, 331], [215, 328],
  [260, 335], [330, 350], [356, 356], [400, 361], [437, 357], [500, 361],
] as const;

const noise = gradientNoise(7);

function skylineAt(x: number): number {
  const last = SKYLINE.length - 1;
  // Beyond the photo the range runs down to the plain.
  if (x <= 0) return fallAway(SKYLINE[0][1], -x);
  if (x >= PHOTO.width) return fallAway(SKYLINE[last][1], x - PHOTO.width);
  const i = SKYLINE.findIndex(([px]) => px > x) - 1;
  const [ax, ay] = SKYLINE[i];
  const [bx, by] = SKYLINE[i + 1];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
}

function fallAway(from: number, distance: number): number {
  const crags = noise(distance / 38, 3) * 46 * Math.min(1, distance / 40);
  return PLAIN - (PLAIN - from - crags) * Math.exp(-((distance / 150) ** 1.3));
}

export function panorama() {
  const minor = new SvgPen();
  const major = new SvgPen();
  const nearest = new Map<number, number>();
  for (let n = LINES; n >= 0; n--) {
    const depth = n / LINES;
    const pen = n % 5 === 0 ? major : minor;
    let drawing = false;
    for (let x = LEFT; x <= RIGHT; x += STEP) {
      const top = skylineAt(x);
      const relief = 0.1 + (0.9 * (PLAIN - top)) / 210;
      const spurs = noise(x / 74 + depth * 2, depth * 5) * 62 + noise(x / 24, depth * 9) * 13;
      const y = top + (PHOTO.height - top) * depth ** 0.9 + spurs * relief * Math.sin(Math.PI * depth);
      // A line shows only where nothing nearer stands in front of it.
      const shown = y < (nearest.get(x) ?? Infinity) - 1;
      if (shown) {
        if (drawing) pen.lineTo(x, y);
        else pen.moveTo(x, y);
        nearest.set(x, y);
      }
      drawing = shown;
    }
  }
  return {
    viewBox: [LEFT, 0, RIGHT - LEFT, PHOTO.height].map((v) => v * 2).join(" "),
    minor: minor.path(),
    major: major.path(),
  };
}
