/**
 * The only place colours are defined. CSS custom properties, the favicon,
 * the Open Graph image, the browser theme colour and the CV all read from here.
 *
 * Per theme: two neutrals (surface/bg, ink) with their muted and line steps,
 * and one accent. `accentText` is the accent darkened/lightened until it passes
 * WCAG AA as body text on `bg` and `surface`.
 *
 * Contrast (on bg / on surface):
 *   light  ink 12.96/14.36  inkMuted 5.79/6.41  accentText 5.74/6.36  lineStrong 3.34/3.70
 *   dark   ink 14.03/12.45  inkMuted 7.53/6.68  accentText 9.51/8.44  lineStrong 3.50/3.11
 *   button text on accent fill: light 6.36, dark 7.74
 */
export const palette = {
  light: {
    bg: "#e8ecea",
    surface: "#f5f7f6",
    ink: "#132826",
    inkMuted: "#4a5e5b",
    line: "#c3cdca",
    lineStrong: "#72837f",
    accent: "#b26e1f",
    accentText: "#8a4a10",
    /** Fill behind button text: dark enough for AA with `onAccent`. */
    accentFill: "#8a4a10",
    onAccent: "#f5f7f6",
    deep: "#0b1413",
  },
  dark: {
    bg: "#111d1c",
    surface: "#182826",
    ink: "#e3e9e6",
    inkMuted: "#9dafab",
    line: "#2b3e3b",
    lineStrong: "#5e7571",
    accent: "#e2a05a",
    accentText: "#edb679",
    accentFill: "#e2a05a",
    onAccent: "#111d1c",
    deep: "#0b1413",
  },
} as const;

type Theme = Record<keyof (typeof palette)["light"], string>;

const toVars = (t: Theme) =>
  [
    `--bg:${t.bg}`,
    `--surface:${t.surface}`,
    `--ink:${t.ink}`,
    `--ink-muted:${t.inkMuted}`,
    `--line:${t.line}`,
    `--line-strong:${t.lineStrong}`,
    `--accent:${t.accent}`,
    `--accent-ink:${t.accentText}`,
    `--accent-fill:${t.accentFill}`,
    `--on-accent:${t.onAccent}`,
    `--deep:${t.deep}`,
    `--focus:${t.accentText}`,
  ].join(";");

/** Inlined in <head> so both themes are defined before first paint. */
export const paletteCss =
  `:root,[data-theme="light"]{${toVars(palette.light)};color-scheme:light}` +
  `[data-theme="dark"]{${toVars(palette.dark)};color-scheme:dark}`;
