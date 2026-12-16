import type { Role } from "@/content/profile";

export interface Waypoint {
  label: string;
  year: string;
  /** 0..1 along the time axis */
  x: number;
  /** 0..1 elevation */
  y: number;
}

const months = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return y * 12 + (m - 1);
};

/**
 * Builds the career elevation profile: time on x, accumulated experience on y.
 * Each role start/end is a waypoint the route passes through; the ridge between
 * them gets a little seeded texture so it reads as terrain, not a chart.
 */
export function buildProfile(roles: Role[], now: Date, width = 1200, height = 320) {
  const nowIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const start = Math.min(...roles.map((r) => months(r.start))) - 2;
  const end = months(nowIso) + 1;
  const span = end - start;
  const xOf = (iso: string) => (months(iso) - start) / span;

  // Elevation grows with time worked; overlapping roles climb faster.
  const elevationAt = (m: number) => {
    let total = 0;
    for (const r of roles) {
      const s = months(r.start);
      const e = r.end ? months(r.end) : end;
      total += Math.max(0, Math.min(m, e) - s);
    }
    return total;
  };
  const maxElevation = elevationAt(end);
  const yOf = (m: number) => 0.08 + 0.82 * (elevationAt(m) / maxElevation);

  const steps = 160;
  // Long, low-frequency undulation: reads as a ridge, not a price chart.
  const ridge = (t: number) => {
    const i = t * steps;
    const texture = Math.sin(i * 0.19 + 0.6) * 0.022 + Math.sin(i * 0.071 + 2) * 0.016;
    return Math.min(0.97, yOf(start + span * t) + texture * Math.min(1, i / 4));
  };

  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    points.push([(i / steps) * width, height - ridge(i / steps) * height]);
  }

  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const area = `${line}L${width} ${height}L0 ${height}Z`;

  const waypoints: Waypoint[] = [];
  for (const r of roles) {
    waypoints.push({ label: r.company.split(" ")[0], year: r.start.slice(0, 4), x: xOf(r.start), y: ridge(xOf(r.start)) });
  }
  // "Now" sits exactly where the line ends, so the arrowhead caps it.
  waypoints.push({ label: "Now", year: String(now.getFullYear()), x: 1, y: ridge(1) });

  // Gridlines only, unlabelled: overlapping roles make summed time exceed calendar
  // years, so a "yrs" scale would overstate experience.
  const gridlines: { y: number; label: string }[] = [];
  for (let yrs = 2; yrs * 12 < maxElevation; yrs += 2) {
    gridlines.push({ y: 0.08 + 0.82 * ((yrs * 12) / maxElevation), label: `${yrs} yrs` });
  }

  // Direction of travel at "Now", in chart units (0..1 on each axis), for the arrowhead.
  // Averaged over the last stretch so the ridge texture doesn't twist it.
  const heading = { dx: 0.06, dy: ridge(1) - ridge(1 - 0.06) };

  return { line, area, width, height, gridlines, heading, waypoints: waypoints.sort((a, b) => a.x - b.x) };
}
