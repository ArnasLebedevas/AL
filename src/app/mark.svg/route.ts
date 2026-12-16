import { palette } from "@/shared/theme/palette";
import { MONOGRAM_PATHS } from "@/shared/brand/monogram";

export const dynamic = "force-static";

/** The favicon: the same AL mark as the header and footer, following the OS theme. */
export function GET() {
  const { light, dark } = palette;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><style>.b{fill:${light.bg}}.i{stroke:${light.ink}}.a{stroke:${light.accent}}@media (prefers-color-scheme:dark){.b{fill:${dark.bg}}.i{stroke:${dark.ink}}.a{stroke:${dark.accent}}}</style><rect class="b" width="48" height="48" rx="6"/><g fill="none" stroke-linecap="square" transform="translate(4.8 4.8) scale(.8)"><path class="i" stroke-width="4.4" d="${MONOGRAM_PATHS.peak}"/><path class="i" stroke-width="4.4" d="${MONOGRAM_PATHS.stem}"/><path class="a" stroke-width="3.2" d="${MONOGRAM_PATHS.contour}"/></g></svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" },
  });
}
