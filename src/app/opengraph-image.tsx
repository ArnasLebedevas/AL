import { ImageResponse } from "next/og";
import { hero, person } from "@/content/profile";
import { generateTerrain } from "@/lib/terrain";
import { MONOGRAM_PATHS } from "@/shared/brand/monogram";
import { palette } from "@/shared/theme/palette";

export const alt = `AL: ${person.name}, ${person.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const t = palette.dark;
  const terrain = generateTerrain({
    seed: 7, width: 1200, height: 630, cols: 60, rows: 32, levels: 14,
    summits: [{ x: 0.8, y: 0.45, h: 1.1, r: 0.18 }],
  });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          background: t.bg, color: t.ink, position: "relative", padding: 72,
        }}
      >
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          {terrain.contours.map((c) => (
            <path key={c.level} d={c.d} fill="none" stroke={t.accent} strokeOpacity={c.index ? 0.4 : 0.16} strokeWidth={c.index ? 2 : 1} />
          ))}
        </svg>
        <svg width="132" height="132" viewBox="0 0 48 48" fill="none" strokeLinecap="square">
          <path d={MONOGRAM_PATHS.peak} stroke={t.ink} strokeWidth="3.5" />
          <path d={MONOGRAM_PATHS.stem} stroke={t.ink} strokeWidth="3.5" />
          <path d={MONOGRAM_PATHS.contour} stroke={t.accent} strokeWidth="2.5" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 860 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1, letterSpacing: -1 }}>{person.name}</div>
          <div style={{ fontSize: 34, marginTop: 20, color: t.accentText }}>{person.title}</div>
          <div style={{ fontSize: 26, marginTop: 24, color: t.inkMuted }}>{hero.headline.replace(`${person.title} building`, "Building")}</div>
        </div>
      </div>
    ),
    size,
  );
}
