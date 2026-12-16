"use client";

import { useEffect } from "react";
import { TerrainMap } from "./terrain-map";

/**
 * Contour lines behind the whole page. Two generated fields sit in a fixed
 * layer; on scroll they travel at different speeds (CSS scroll timeline), so
 * the lines slide across each other like terrain passing beneath. A slow
 * ambient drift keeps them alive when the page is still. Static under
 * reduced motion.
 *
 * While the window is being resized the field is hidden (data-resizing on
 * <html>, see motion.css) and fades back once resizing stops, so the rest of
 * the page repaints at once instead of lagging behind a stretched frame.
 */
export function ContourField() {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const onResize = () => {
      // Mobile browsers fire resize as the address bar shows and hides; only
      // a real change in width, or a large change in height, counts.
      if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 120) return;
      width = window.innerWidth;
      height = window.innerHeight;
      root.dataset.resizing = "";
      clearTimeout(timer);
      timer = window.setTimeout(() => delete root.dataset.resizing, 200);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(timer);
      delete root.dataset.resizing;
    };
  }, []);

  return (
    <div className="contour-field" aria-hidden>
      <TerrainMap name="field-b" className="field field-b" />
      <TerrainMap name="field-a" className="field field-a" />
    </div>
  );
}
