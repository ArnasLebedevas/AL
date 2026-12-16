import { TerrainMap } from "./terrain-map";

/**
 * Contour lines behind the whole page. Two generated fields sit in a fixed
 * layer; on scroll they travel at different speeds (CSS scroll timeline), so
 * the lines slide across each other like terrain passing beneath. A slow
 * ambient drift keeps them alive when the page is still. Static under
 * reduced motion.
 */
export function ContourField() {
  return (
    <div className="contour-field" aria-hidden>
      <TerrainMap name="field-b" className="field field-b" />
      <TerrainMap name="field-a" className="field field-a" />
    </div>
  );
}
