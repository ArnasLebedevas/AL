import { ImageResponse } from "next/og";
import { hero, person } from "@/content/profile";
import { rangeSvg } from "@/features/landscape/range-svg";
import { palette } from "@/shared/theme/palette";

export const alt = `AL: ${person.name}, ${person.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The hero's landscape, cropped to its summits. Two viewBox units per field unit. */
const MAP = { width: 1200, height: 372, viewBox: "-1000 -1389 4480 1389" };
/** Viewbox units per output pixel, because the renderer has no non-scaling strokes. */
const PX = 4480 / MAP.width;

/** The site's own fonts, fetched once at build time like next/font does; the renderer can't read those files. */
async function googleFont(family: string) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}`)).text();
  const url = css.match(/url\((\S+?\.ttf)\)/)?.[1];
  if (!url) throw new Error(`No TrueType file for ${family}`);
  return (await fetch(url)).arrayBuffer();
}

export default async function OpengraphImage() {
  const t = palette.light;
  const { minor, major, sun } = rangeSvg("wide");

  const [display, text] = await Promise.all([googleFont("Archivo:wdth,wght@75,700"), googleFont("Atkinson+Hyperlegible+Next:wght@400")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: t.bg, color: t.ink, fontFamily: "Text" }}>
        <svg width={MAP.width} height={MAP.height} viewBox={MAP.viewBox} fill="none">
          <path d={sun} fill={t.accent} />
          <path d={minor} stroke={t.ink} strokeOpacity={0.5} strokeWidth={PX} />
          <path d={major} stroke={t.accent} strokeWidth={PX * 2.2} />
        </svg>
        <div style={{ height: 3, background: t.ink }} />
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 64px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Display", fontSize: 84, lineHeight: 1, letterSpacing: -1 }}>{person.name}</div>
            <div style={{ fontSize: 34, marginTop: 18, color: t.accentText }}>{person.title}</div>
          </div>
          <div style={{ display: "flex", width: 430, fontSize: 28, lineHeight: 1.35, color: t.inkMuted }}>{hero.headline}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Display", data: display },
        { name: "Text", data: text },
      ],
    },
  );
}
