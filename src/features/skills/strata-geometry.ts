export interface StratumShape {
  id: string;
  d: string;
  /** Vertical centre of the layer at the label's x position. */
  labelY: number;
}

/**
 * Lays the skill groups out as a geological cross-section, surface to bedrock.
 * Thickness follows each group's tool count (with a floor so one-tool layers
 * stay legible); boundaries undulate so the layers read as rock, not bars.
 */
export function buildStrata(layers: { id: string; weight: number }[], width = 1000, height = 560) {
  const surface = 40;
  const usable = height - surface;
  const segments = 24;
  const weights = layers.map((l) => Math.max(l.weight, 2.2));
  const total = weights.reduce((a, b) => a + b, 0);
  const labelIndex = 3; // x of the in-layer label, in segments

  const boundary = (offset: number, k: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= segments; i++) {
      const x = (i / segments) * width;
      const wave = Math.sin(i * 0.55 + k * 1.3) * 7 + Math.sin(i * 0.21 + k) * 10;
      pts.push([x, offset + wave]);
    }
    return pts;
  };

  const lines: [number, number][][] = [boundary(surface, 0)];
  let y = surface;
  weights.forEach((w, k) => {
    y += (w / total) * usable;
    lines.push(k === weights.length - 1 ? boundary(height, k + 1).map(([x]) => [x, height]) : boundary(y, k + 1));
  });

  const toD = (pts: [number, number][]) => pts.map(([x, yy]) => `${x.toFixed(1)} ${yy.toFixed(1)}`).join("L");

  const shapes: StratumShape[] = layers.map((l, k) => ({
    id: l.id,
    d: `M${toD(lines[k])}L${toD([...lines[k + 1]].reverse())}Z`,
    labelY: (lines[k][labelIndex][1] + lines[k + 1][labelIndex][1]) / 2,
  }));

  return { shapes, surface: `M${toD(lines[0])}`, labelX: (labelIndex / segments) * width, width, height };
}
