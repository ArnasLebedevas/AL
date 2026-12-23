import { groundAt, heightAt, REACH, smooth, type Range } from "./range";

/** A path under construction: a canvas Path2D fits, and so does the SVG writer. */
export interface Pen {
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
}

export interface Ring {
  x: number;
  y: number;
  /** Seconds since the click. */
  age: number;
}

export interface Weather {
  /** 0 is a level plain, 1 the finished range. */
  rise: number;
  /** Lines walk towards the viewer over land that stands still; counted in line spacings. */
  drift: number;
  /** Seconds, for the swell on the lake. */
  time: number;
  /** A swell under the pointer, in units, and its height. */
  pointer: { x: number; y: number; height: number };
  rings: readonly Ring[];
}

export interface Pens {
  minor: Pen;
  major: Pen;
  /** The farthest line, which is only just coming into view, and how far it has come. */
  arriving: Pen;
}

export const STILL: Weather = { rise: 1, drift: 0.3, time: 0, pointer: { x: 0, y: 0, height: 0 }, rings: [] };
export const RING_LIFE = 2.2;
/** Every fifth line is an ochre one, as on the site's other maps. */
const MAJOR_EVERY = 5;
/** The lake shows the range this much flatter than it is. */
const MIRROR = 2.7;

/**
 * Draws every line from the near shore back to the far ridge, for the columns
 * `from` to `to`. A line shows only where nothing nearer stands in front of it,
 * so there is nothing to paint over and the background stays transparent.
 * Returns the skyline (y per column), which the sun sets behind.
 */
export function traceRange(range: Range, weather: Weather, pens: Pens, from = 0, to = range.cols - 1): Float32Array {
  const { lines, shore, noise, left, step, sun } = range;
  const { rise, time, pointer, rings } = weather;
  const horizon = new Float32Array(range.cols).fill(1e4);
  const lake = groundAt(range, shore);
  const unit = -range.back / 318; // The narrow picture is drawn smaller; so are its waves.
  const width = (to - from) * step;
  const whole = Math.floor(weather.drift);
  const part = weather.drift - whole;

  const risen = new Float32Array(range.cols);
  for (let i = from; i <= to; i++) risen[i] = smooth(rise * 1.7 - (0.7 * (i - from) * step) / width);

  for (let n = Math.ceil(lines * REACH); n >= 0; n--) {
    const depth = (n + part) / lines;
    const ground = groundAt(range, depth);
    const water = smooth((depth - shore) / 0.05);
    const major = (((n - whole) % MAJOR_EVERY) + MAJOR_EVERY) % MAJOR_EVERY === 2;
    const land = n === 0 ? pens.arriving : major ? pens.major : pens.minor;
    let pen = land;
    // Once it is up, the sun leaves a path on the water, wider towards the viewer.
    const path = sun[2] * (0.45 + (depth - shore) * 2.6) * smooth(rise * 3 - 2);
    const swell = water * (0.5 + (depth - shore) * 5) * unit;
    const thin = Math.max(0, depth - 0.92) * 1.3;
    // The reflection is squeezed, and trembles more the closer it comes.
    const mirrored = (ground - lake) * MIRROR;
    let drawing = false;
    let lastX = 0;
    let lastY = 0;
    let lastGap = 0;

    for (let i = from; i <= to; i++) {
      const x = left + i * step;
      let y = ground - heightAt(range, i, depth) * risen[i];
      if (swell) y += swell * (Math.sin(x / (61 * unit) + time * 0.7 + depth * 41) + 0.6 * Math.sin(x / (27 * unit) - time * 0.9 + depth * 97));
      if (pointer.height) {
        const dx = (x - pointer.x) / (105 * unit);
        const dy = (y - pointer.y) / (62 * unit);
        const away = dx * dx + dy * dy;
        if (away < 9) y -= pointer.height * 30 * unit * Math.exp(-away);
      }
      for (const ring of rings) {
        const away = Math.hypot(x - ring.x, (ground - ring.y) * 2.6);
        const k = (away - ring.age * 520 * unit) / ((34 + ring.age * 46) * unit);
        if (k > -3 && k < 3) y -= 24 * unit * Math.exp(-k * k) * (1 - ring.age / RING_LIFE) ** 1.6;
      }

      let shown = true;
      if (water > 0.5) {
        // On open water a line is only a glint; under the mountains it is their reflection.
        const tremble = noise(x / (46 * unit), depth * 30 + time * 0.16);
        const col = Math.min(to, Math.max(from, Math.round(i + (tremble * 26 * unit * (depth - shore) * 6) / step)));
        const under = range.skyline[col] * risen[col] * (1 + tremble * 0.3) - mirrored;
        const glint = noise(x / (120 * unit) + n * 7.3 - whole * 7.3, time * 0.12 + 5);
        const sunny = Math.abs(x - sun[0] + tremble * sun[2] * 0.8) < path;
        shown = glint > thin + (sunny ? -0.3 : under > 0 ? -0.45 : 0.3);
        const next = sunny ? pens.major : pens.minor;
        if (next !== pen) drawing = false;
        pen = next;
      }

      // The gap to whatever stands in front; its sign decides, its size finds the exact crossing.
      const gap = shown ? horizon[i] - y : -1;
      if (gap > 0) {
        if (!drawing) {
          if (i > from && shown && lastGap < 0 && lastGap > -40 && water <= 0.5) {
            const t = lastGap / (lastGap - gap);
            pen.moveTo(lastX + (x - lastX) * t, lastY + (y - lastY) * t);
            pen.lineTo(x, y);
          } else pen.moveTo(x, y);
          drawing = true;
        } else pen.lineTo(x, y);
      } else {
        if (drawing && water <= 0.5) {
          const t = lastGap / (lastGap - gap);
          pen.lineTo(lastX + (x - lastX) * t, lastY + (y - lastY) * t);
        }
        drawing = false;
      }
      if (y < horizon[i]) horizon[i] = y;
      lastX = x;
      lastY = y;
      lastGap = gap;
    }
  }
  return horizon;
}

/** The part of the sun that stands above the skyline, as one closed outline. */
export function traceSun(range: Range, skyline: Float32Array, rise: number, pen: Pen) {
  const [x, top, radius] = range.sun;
  const y = top + (1 - rise) * radius * 3.4;
  const at = (px: number) => {
    const i = (px - range.left) / range.step;
    const j = Math.floor(i);
    return skyline[j] + (skyline[j + 1] - skyline[j]) * (i - j);
  };
  const steps = 48;
  const lower: [number, number][] = [];
  let open = false;
  for (let k = 0; k <= steps; k++) {
    const angle = Math.PI * (k / steps);
    const px = x - Math.cos(angle) * radius;
    const half = Math.sin(angle) * radius;
    const edge = at(px);
    if (y - half >= edge) continue;
    if (open) pen.lineTo(px, y - half);
    else pen.moveTo(px, y - half);
    open = true;
    lower.push([px, Math.min(y + half, edge)]);
  }
  for (const [px, py] of lower.reverse()) pen.lineTo(px, py);
}
