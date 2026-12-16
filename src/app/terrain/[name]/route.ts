import { generateTerrain } from "@/lib/terrain";
import { terrainPresets } from "@/shared/brand/terrain-presets";

/**
 * Serves each contour map as a static SVG, generated at build time. Pages use
 * these as CSS masks over var(--accent), so the lines follow the theme while
 * the path data stays out of the HTML and the React payload.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(terrainPresets).map((name) => ({ name }));
}

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const { stroke = 1, ...options } = terrainPresets[name];
  const t = generateTerrain(options);

  const lines = t.contours
    .map(
      (c) =>
        `<path d="${c.d}" stroke-width="${((c.index ? 1.6 : 0.9) * stroke).toFixed(2)}" stroke-opacity="${c.index ? 1 : 0.55}"/>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t.width} ${t.height}"><g fill="none" stroke="#000">${lines}</g></svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
