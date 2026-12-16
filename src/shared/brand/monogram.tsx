import { cn } from "@/lib/utils";

/**
 * The AL monogram: an A drawn as a summit, standing on the same ground line
 * that forms the foot of the L. The A's crossbar is a contour line.
 * Built on a 48-unit grid; `pathLength=1` lets CSS draw each stroke.
 */
export const MONOGRAM_PATHS = {
  peak: "M3 42 L15 6 L27 42 H45",
  stem: "M33 9 V42",
  contour: "M7.3 29 Q11 26.4 15 29 T22.7 29",
} as const;

interface Props {
  className?: string;
  /** Accessible name. Omit when the monogram is decorative. */
  title?: string;
  strokeWidth?: number;
}

export function Monogram({ className, title, strokeWidth = 3.5 }: Props) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path className="mono-peak" d={MONOGRAM_PATHS.peak} pathLength={1} />
      <path className="mono-stem" d={MONOGRAM_PATHS.stem} pathLength={1} />
      <path
        className="mono-contour"
        d={MONOGRAM_PATHS.contour}
        pathLength={1}
        strokeWidth={strokeWidth * 0.7}
        stroke="var(--accent)"
      />
    </svg>
  );
}
