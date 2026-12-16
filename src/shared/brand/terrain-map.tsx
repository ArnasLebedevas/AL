import { cn } from "@/lib/utils";
import type { TerrainName } from "./terrain-presets";

interface Props {
  name: TerrainName;
  className?: string;
}

/**
 * A contour map drawn in the theme's accent colour. The geometry is a static
 * SVG generated at build time (see app/terrain/[name]); here it's only a mask,
 * so it costs nothing in the HTML and recolours instantly with the theme.
 * Decorative: the maps carry no information a reader needs.
 */
export function TerrainMap({ name, className }: Props) {
  return (
    <div
      aria-hidden
      className={cn("terrain", className)}
      style={{ "--terrain": `url(/terrain/${name})` } as React.CSSProperties}
    />
  );
}
