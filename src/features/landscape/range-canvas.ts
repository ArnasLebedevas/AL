import type { Placement, Range } from "./range";
import { RING_LIFE, traceRange, traceSun, type Ring, type Weather } from "./trace";

export interface RangeColors {
  line: string;
  accent: string;
}

/** Draws the live range. Lines only, on a transparent canvas, so 2D is all it needs. */
export class RangeCanvas {
  private context: CanvasRenderingContext2D;
  private rings: { x: number; y: number; start: number }[] = [];
  private place: Placement = { x: 0, y: 0, scale: 1 };
  private ratio = 1;
  private width = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    public range: Range,
    public colors: RangeColors,
  ) {
    this.context = canvas.getContext("2d")!;
  }

  resize(width: number, height: number, place: Placement) {
    this.ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = width;
    this.place = place;
    this.canvas.width = Math.round(width * this.ratio);
    this.canvas.height = Math.round(height * this.ratio);
  }

  /** From CSS px inside the picture to its units. */
  toUnits(x: number, y: number) {
    const { x: left, y: top, scale } = this.place;
    return { x: (x - left) / scale, y: (y - top) / scale };
  }

  ring(x: number, y: number, now: number) {
    this.rings = [...this.rings.slice(-3), { ...this.toUnits(x, y), start: now }];
  }

  /** `pointer` is in CSS px. Returns true while a ring is still travelling. */
  render(now: number, weather: Omit<Weather, "rings">): boolean {
    const { context, range, place, ratio, colors } = this;
    this.rings = this.rings.filter((ring) => now - ring.start < RING_LIFE);
    const rings: Ring[] = this.rings.map(({ x, y, start }) => ({ x, y, age: now - start }));
    const pointer = { ...this.toUnits(weather.pointer.x, weather.pointer.y), height: weather.pointer.height };

    const minor = new Path2D();
    const major = new Path2D();
    const arriving = new Path2D();
    const sun = new Path2D();
    const col = (x: number) => Math.min(range.cols - 1, Math.max(0, Math.round((this.toUnits(x, 0).x - range.left) / range.step)));
    const from = Math.max(0, col(0) - 1);
    const to = Math.min(range.cols - 1, col(this.width) + 1);
    const skyline = traceRange(range, { ...weather, pointer, rings }, { minor, major, arriving }, from, to);
    traceSun(range, skyline, weather.rise, sun);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const zoom = place.scale * ratio;
    context.setTransform(zoom, 0, 0, zoom, place.x * ratio, place.y * ratio);
    context.lineJoin = "round";
    context.fillStyle = colors.accent;
    context.fill(sun);
    context.strokeStyle = colors.line;
    context.lineWidth = 1 / place.scale;
    context.globalAlpha = MINOR_OPACITY;
    context.stroke(minor);
    context.globalAlpha = MINOR_OPACITY * (weather.drift % 1);
    context.stroke(arriving);
    context.globalAlpha = 1;
    context.strokeStyle = colors.accent;
    context.lineWidth = 1.8 / place.scale;
    context.stroke(major);
    return rings.length > 0;
  }
}

/** Matches .landscape-minor. */
const MINOR_OPACITY = 0.6;
