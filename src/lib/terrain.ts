/**
 * Deterministic terrain + contour generator.
 *
 * Runs in Server Components only (at build time for this static page), so the
 * browser receives finished SVG path strings and no generation code.
 * Heightfield = seeded value-noise fBm + optional gaussian summits; contours are
 * traced with marching squares and smoothed with quadratic midpoints.
 */

export interface Summit {
  /** 0..1 across the field */
  x: number;
  y: number;
  /** relative height, ~0..1 */
  h: number;
  /** spread, in field units (0..1) */
  r: number;
}

export interface TerrainOptions {
  seed: number;
  /** Grid columns/rows sampled. Higher = smoother, heavier markup. */
  cols: number;
  rows: number;
  /** Output coordinate size. */
  width: number;
  height: number;
  /** Number of contour levels. */
  levels: number;
  /** Noise feature size, in grid cells. */
  scale?: number;
  summits?: Summit[];
  /** How strongly noise perturbs summits (0..1). */
  roughness?: number;
  /** Drop tiny rings/specks shorter than this many points. */
  minPoints?: number;
}

export interface Contour {
  level: number;
  /** 0..1 position of this level between min and max height */
  t: number;
  d: string;
  /** Every fifth line is an index contour, drawn heavier — as on real maps. */
  index: boolean;
}

export interface SpotHeight {
  x: number;
  y: number;
  value: number;
}

export interface Terrain {
  contours: Contour[];
  peak: SpotHeight;
  width: number;
  height: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed: number) {
  const rand = mulberry32(seed);
  const size = 256;
  const values = new Float32Array(size * size).map(() => rand());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const at = (x: number, y: number) =>
    values[(((y % size) + size) % size) * size + (((x % size) + size) % size)];

  return (x: number, y: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const sx = smooth(x - x0);
    const sy = smooth(y - y0);
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
    return a + (b - a) * sy;
  };
}

function heightfield(o: TerrainOptions) {
  const noise = makeNoise(o.seed);
  const scale = o.scale ?? 9;
  const rough = o.roughness ?? 0.55;
  const field = new Float32Array(o.cols * o.rows);

  for (let j = 0; j < o.rows; j++) {
    for (let i = 0; i < o.cols; i++) {
      let n = 0;
      let amp = 1;
      let freq = 1 / scale;
      for (let octave = 0; octave < 4; octave++) {
        n += noise(i * freq + octave * 31, j * freq + octave * 17) * amp;
        amp *= 0.5;
        freq *= 2;
      }
      let h = n * rough;
      const u = i / (o.cols - 1);
      const v = j / (o.rows - 1);
      const aspect = o.width / o.height;
      for (const s of o.summits ?? []) {
        const dx = (u - s.x) * aspect;
        const dy = v - s.y;
        h += s.h * Math.exp(-(dx * dx + dy * dy) / (2 * s.r * s.r));
      }
      field[j * o.cols + i] = h;
    }
  }
  return field;
}

type Point = [number, number];

function traceLevel(
  field: Float32Array,
  cols: number,
  rows: number,
  level: number,
  minPoints: number,
): Point[][] {
  // Each crossing sits on a grid edge; edges are keyed so segments can be chained.
  const hKey = (i: number, j: number) => j * cols + i; // edge (i,j)-(i+1,j)
  const vKey = (i: number, j: number) => cols * rows + j * cols + i; // (i,j)-(i,j+1)
  const v = (i: number, j: number) => field[j * cols + i];

  const point = new Map<number, Point>();
  const links = new Map<number, number[]>();

  const cross = (key: number, a: Point, b: Point, va: number, vb: number) => {
    if (!point.has(key)) {
      const t = (level - va) / (vb - va);
      point.set(key, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return key;
  };
  const link = (a: number, b: number) => {
    (links.get(a) ?? links.set(a, []).get(a)!).push(b);
    (links.get(b) ?? links.set(b, []).get(b)!).push(a);
  };

  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const tl = v(i, j);
      const tr = v(i + 1, j);
      const br = v(i + 1, j + 1);
      const bl = v(i, j + 1);
      const c =
        (tl > level ? 8 : 0) |
        (tr > level ? 4 : 0) |
        (br > level ? 2 : 0) |
        (bl > level ? 1 : 0);
      if (c === 0 || c === 15) continue;

      const top = () => cross(hKey(i, j), [i, j], [i + 1, j], tl, tr);
      const right = () => cross(vKey(i + 1, j), [i + 1, j], [i + 1, j + 1], tr, br);
      const bottom = () => cross(hKey(i, j + 1), [i, j + 1], [i + 1, j + 1], bl, br);
      const left = () => cross(vKey(i, j), [i, j], [i, j + 1], tl, bl);

      switch (c) {
        case 1: case 14: link(left(), bottom()); break;
        case 2: case 13: link(bottom(), right()); break;
        case 3: case 12: link(left(), right()); break;
        case 4: case 11: link(top(), right()); break;
        case 6: case 9: link(top(), bottom()); break;
        case 7: case 8: link(left(), top()); break;
        case 5: link(left(), top()); link(bottom(), right()); break;
        case 10: link(left(), bottom()); link(top(), right()); break;
      }
    }
  }

  const seen = new Set<number>();
  const lines: Point[][] = [];
  const walk = (start: number) => {
    const line: number[] = [start];
    seen.add(start);
    let current = start;
    for (;;) {
      const next = links.get(current)?.find((n) => !seen.has(n));
      if (next === undefined) break;
      seen.add(next);
      line.push(next);
      current = next;
    }
    return line;
  };

  // Open lines first (endpoints with a single link), then closed rings.
  for (const [key, adj] of links) {
    if (adj.length === 1 && !seen.has(key)) lines.push(walk(key).map((k) => point.get(k)!));
  }
  for (const key of links.keys()) {
    if (!seen.has(key)) {
      const ring = walk(key).map((k) => point.get(k)!);
      ring.push(ring[0]);
      lines.push(ring);
    }
  }
  return lines.filter((l) => l.length > minPoints);
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function toPath(line: Point[], sx: number, sy: number) {
  const p = line.map(([x, y]) => [x * sx, y * sy] as Point);
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let k = 1; k < p.length - 1; k++) {
    const mx = (p[k][0] + p[k + 1][0]) / 2;
    const my = (p[k][1] + p[k + 1][1]) / 2;
    d += `Q${r1(p[k][0])} ${r1(p[k][1])} ${r1(mx)} ${r1(my)}`;
  }
  const last = p[p.length - 1];
  return `${d}L${r1(last[0])} ${r1(last[1])}`;
}

export function generateTerrain(o: TerrainOptions): Terrain {
  const field = heightfield(o);
  let min = Infinity;
  let max = -Infinity;
  let peakIndex = 0;
  field.forEach((h, k) => {
    if (h < min) min = h;
    if (h > max) {
      max = h;
      peakIndex = k;
    }
  });

  const sx = o.width / (o.cols - 1);
  const sy = o.height / (o.rows - 1);
  const contours: Contour[] = [];

  for (let l = 1; l <= o.levels; l++) {
    const t = l / (o.levels + 1);
    const level = min + (max - min) * t;
    const d = traceLevel(field, o.cols, o.rows, level, o.minPoints ?? 8)
      .map((line) => toPath(line, sx, sy))
      .join("");
    if (d) contours.push({ level, t, d, index: l % 5 === 0 });
  }

  return {
    contours,
    width: o.width,
    height: o.height,
    peak: {
      x: r1((peakIndex % o.cols) * sx),
      y: r1(Math.floor(peakIndex / o.cols) * sy),
      value: max,
    },
  };
}
