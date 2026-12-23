export interface Rock {
  /** Where the slab's box starts and how wide it is, in widths of the section. */
  start: number;
  span: number;
  clipPath: string;
}

/** Distance from the top of the box to the mean line of the wave, in px. */
const CREST = 28;

const STEPS = 72;
/** How far a slab runs past the edge it has to stay glued to, and past the edge it leads with. */
const BLEED = 0.08;
const TONGUE = 0.45;

const smooth = (t: number) => t * t * (3 - 2 * t);
const px = (n: number) => `${n.toFixed(1)}px`;

/**
 * The outline of one layer: a waved top and underside, and one end that pinches
 * out into a tongue, the way sediment thins at its leading edge. The tongue lies
 * off screen once the layer has settled. Percentages across and pixels down keep
 * the wave's height the same at every width, with nothing to measure in script.
 */
export function rockOutline(index: number, from: "left" | "right"): Rock {
  const start = from === "left" ? -BLEED : -TONGUE;
  const span = 1 + BLEED + TONGUE;

  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const u = start + (i / STEPS) * span;
    const past = Math.max(0, from === "left" ? u - 1 - BLEED : -BLEED - u);
    const pinch = smooth(Math.min(1, past / (TONGUE - BLEED)));

    const crest = CREST + Math.sin(u * 7.7 + index * 1.9) * 9 + Math.sin(u * 17 + index * 4.1) * 4;
    const base = 8 + Math.sin(u * 6.1 + index * 2.7) * 6;
    const x = `${((i / STEPS) * 100).toFixed(2)}%`;

    top.push(
      pinch ? `${x} calc(${px(crest)} * ${(1 - pinch).toFixed(3)} + (100% - ${px(base)}) * ${pinch.toFixed(3)})` : `${x} ${px(crest)}`,
    );
    bottom.push(`${x} calc(100% - ${px(base)})`);
  }

  return { start, span, clipPath: `polygon(${[...top, ...bottom.reverse()].join(", ")})` };
}
