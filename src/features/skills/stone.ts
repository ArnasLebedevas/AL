/** How far, in px, a cut between two stones leans to either side. */
const LEAN = 7;
const STEPS = 10;
const cut = (seed: number) => LEAN * (0.45 + 0.55 * Math.sin(seed * 2.4));
const px = (n: number) => `${n.toFixed(1)}px`;

/**
 * The outline of one stone. A row is a single bed of rock, split by slanted
 * cuts: its waved top and underside run on from stone to stone, and neighbours
 * share the lean of the cut between them.
 */
export function stoneOutline(layer: number, index: number): string {
  const edge = (phase: number, side: 1 | -1) =>
    Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      const lean = side * (cut(layer + index) * (1 - t) + cut(layer + index + 1) * t);
      const depth = 2.5 + Math.sin((index + t) * 1.9 + phase) * 2.5;
      const x = `calc(${px(LEAN + lean - t * LEAN * 2)} + ${(t * 100).toFixed(0)}%)`;
      return `${x} ${side === 1 ? px(depth) : `calc(100% - ${px(depth)})`}`;
    });
  return `polygon(${[...edge(layer * 1.7, 1), ...edge(layer * 2.9 + 1, -1).reverse()].join(", ")})`;
}
