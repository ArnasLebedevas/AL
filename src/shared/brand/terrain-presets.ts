import type { TerrainOptions } from "@/lib/terrain";

type Preset = TerrainOptions & {
  /** Stroke multiplier: maps shown smaller than their viewBox need heavier lines. */
  stroke?: number;
};

/**
 * The contour field is the site's recurring motif: behind the whole page
 * (the two fields), behind the hero portrait and on the 404 page.
 */
export const terrainPresets: Record<string, Preset> = {
  // Two fields behind the whole page, moved at different speeds on scroll so
  // their lines slide past each other (see .contour-field in motion.css).
  "field-a": {
    seed: 21, width: 1600, height: 2400, cols: 44, rows: 66, levels: 14, scale: 16, roughness: 0.42,
    summits: [{ x: 0.78, y: 0.22, h: 0.9, r: 0.18 }, { x: 0.15, y: 0.7, h: 0.7, r: 0.2 }],
    stroke: 1.4,
  },
  "field-b": {
    seed: 58, width: 1600, height: 2400, cols: 36, rows: 54, levels: 9, scale: 20,
    summits: [{ x: 0.3, y: 0.35, h: 0.8, r: 0.25 }],
    stroke: 1.2,
  },
  // Behind the hero portrait: the summit sits behind the head, so the rings
  // radiate out from the person standing on the map.
  portrait: {
    seed: 7, width: 800, height: 1000, cols: 48, rows: 60, levels: 16, scale: 12, roughness: 0.3,
    summits: [{ x: 0.5, y: 0.3, h: 1, r: 0.32 }],
    stroke: 1.8,
  },
  "not-found": {
    seed: 404, width: 1600, height: 1000, cols: 72, rows: 45, levels: 18, scale: 13, roughness: 0.38,
    summits: [{ x: 0.7, y: 0.5, h: 0.4, r: 0.2 }],
  },
};

export type TerrainName = "field-a" | "field-b" | "portrait" | "not-found";
