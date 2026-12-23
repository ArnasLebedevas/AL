import type { Role } from "@/content/profile";

/**
 * The career as a landform: time on x, accumulated months worked on y.
 * Everything drawn on it (line, land, depth lines, pins, role columns, the
 * pointer's marker) uses one coordinate system: UNIT x UNIT over a box whose
 * bottom edge is "no work yet" and whose top edge is "Now". SVG and HTML both
 * map onto that box by percentage, so they meet at every width unmeasured.
 */
export const UNIT = 1000;
/** Depth below the box that belongs to the ridge, down to where the roles start. */
export const DEPTH = 270;
/** Paths run this far past the box on both sides, enough for a 2560px screen. */
const BLEED = 1000;
const STEPS = 150;
const DEPTH_LINES = 12;
const DEPTH_STEPS = 60;

export interface RidgeRole {
  id: string;
  label: string;
  year: string;
  /** Months since the first role started; `to` is exclusive. */
  from: number;
  to: number;
  /** 0..1 along the box. */
  x: number;
  current: boolean;
}

export interface Profile {
  /** Calendar month (year * 12 + month) at x = 0. */
  origin: number;
  /** Months from the first role to now. */
  span: number;
  roles: RidgeRole[];
  /** Height of the line, 0..1, at evenly spaced x. The line is drawn through exactly these. */
  heights: number[];
  line: string;
  land: string;
  /** `base` is the level a depth line lies at before the ground rises. */
  depths: { d: string; base: number }[];
}

const months = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return y * 12 + (m - 1);
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number) => Math.round(n * 10) / 10;

/** Expects roles oldest first. */
export function buildProfile(roles: Role[], now: Date): Profile {
  const origin = months(roles[0].start);
  const span = now.getFullYear() * 12 + now.getMonth() + 1 - origin;

  const ridgeRoles = roles.map((r): RidgeRole => {
    const from = months(r.start) - origin;
    const label = r.company.split(" ")[0];
    return {
      id: `role-${label.toLowerCase()}`,
      label,
      year: r.start.slice(0, 4),
      from,
      to: r.end ? months(r.end) - origin + 1 : span,
      x: from / span,
      current: r.end === null,
    };
  });

  // Overlapping roles both count, so the line climbs faster there.
  const worked = (m: number) => ridgeRoles.reduce((sum, r) => sum + Math.max(0, Math.min(m, r.to) - r.from), 0);
  // Averaged over about three months either side, which rounds the corners off
  // without moving the climb, plus a swell too small to change what it says.
  const smooth = (x: number) => {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += worked(clamp(x * span + k * 0.8, 0, span));
    return sum / 9 / worked(span);
  };
  const swell = (x: number) => 0.01 * Math.sin(x * 21) * Math.min(1, x * 6, (1 - x) * 6);
  const [low, high] = [smooth(0), smooth(1)];
  const heightAt = (x: number) => (smooth(x) - low) / (high - low) + swell(x);

  const heights = Array.from({ length: STEPS + 1 }, (_, i) => Math.round(heightAt(i / STEPS) * 1e4) / 1e4);
  const line =
    `M${-BLEED} ${UNIT}` +
    heights.map((h, i) => `L${round((i / STEPS) * UNIT)} ${round((1 - h) * UNIT)}`).join("") +
    `L${UNIT + BLEED} 0`;
  const land = `${line}V${UNIT + DEPTH}H${-BLEED}Z`;

  // Each line down keeps less of the ridge and more of its own grain, until the last lies flat.
  const depths = Array.from({ length: DEPTH_LINES }, (_, n) => {
    const i = n + 1;
    const k = i / DEPTH_LINES;
    const base = UNIT + (DEPTH / (DEPTH_LINES + 1)) * i;
    const grain = (x: number) =>
      9 * k * (Math.sin(x * 19 + i * 0.7) + 0.5 * Math.sin(x * 47 + i * 1.1) + 0.3 * Math.sin(x * 83 + i * 1.9));
    let d = "";
    for (let s = -DEPTH_STEPS / 2; s <= DEPTH_STEPS * 1.5; s++) {
      const x = s / DEPTH_STEPS;
      const y = base - (1 - k) * UNIT * heightAt(clamp(x, 0, 1)) + grain(x);
      d += `${d ? "L" : "M"}${round(x * UNIT)} ${round(y)}`;
    }
    return { d, base: round(base) };
  });

  return { origin, span, roles: ridgeRoles, heights, line, land, depths };
}

/** Height of the drawn line at x, both 0..1. */
export function heightOn({ heights }: Profile, x: number) {
  const at = clamp(x, 0, 1) * (heights.length - 1);
  const i = Math.min(Math.floor(at), heights.length - 2);
  return heights[i] + (heights[i + 1] - heights[i]) * (at - i);
}

/** Indexes of the roles that ran in a given month since the start. */
export function runningIn({ roles }: Profile, month: number) {
  return roles.flatMap((r, i) => (month >= r.from && month < r.to ? [i] : []));
}

const monthName = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/** "Mar 2025" for a month since the start. */
export function nameMonth({ origin }: Profile, month: number) {
  const at = origin + month;
  const year = Math.floor(at / 12);
  return `${monthName.format(Date.UTC(year, at % 12))} ${year}`;
}
