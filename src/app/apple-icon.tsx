import { ImageResponse } from "next/og";
import { palette } from "@/shared/theme/palette";
import { MONOGRAM_PATHS } from "@/shared/brand/monogram";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const t = palette.dark;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: t.bg }}>
        <svg width="120" height="120" viewBox="0 0 48 48" fill="none" strokeLinecap="square">
          <path d={MONOGRAM_PATHS.peak} stroke={t.ink} strokeWidth="3.5" />
          <path d={MONOGRAM_PATHS.stem} stroke={t.ink} strokeWidth="3.5" />
          <path d={MONOGRAM_PATHS.contour} stroke={t.accent} strokeWidth="2.5" />
        </svg>
      </div>
    ),
    size,
  );
}
