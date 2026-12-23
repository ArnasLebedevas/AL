import type { Composition } from "./range";
import { rangeSvg, type RangeSvg } from "./range-svg";

const COMPOSITIONS: Composition[] = ["wide", "narrow"];
const drawn: Partial<Record<Composition, RangeSvg>> = {};

/**
 * The range as plain SVG, one drawing per composition; CSS shows the one that
 * fits. This is the whole picture without JavaScript or motion. Everywhere
 * else it holds the place, and the measurements, for the live one.
 */
export function LandscapeStill() {
  return COMPOSITIONS.map((composition) => {
    const { viewBox, minor, major, arriving, sun } = (drawn[composition] ??= rangeSvg(composition));
    return (
      <svg key={composition} viewBox={viewBox} className="landscape-still" data-composition={composition} fill="none" aria-hidden>
        <path d={sun} className="landscape-sun" />
        <path d={minor} className="landscape-minor" />
        <path d={arriving} className="landscape-minor landscape-arriving" />
        <path d={major} className="landscape-major" />
      </svg>
    );
  });
}
