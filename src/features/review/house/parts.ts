import { lerp, polygon, round } from "./geometry";
import { LEVELS } from "./land";

/** Where a part stands: the middle of its base, and its lean in degrees. */
export interface Pose {
  x: number;
  y: number;
  lean: number;
}

/** A hole in a wall, measured from the wall's lower left corner. */
interface Opening {
  x: number;
  sill: number;
  width: number;
  height: number;
}

type Skin = "stone" | "boards" | "battens" | "wide-battens";

interface Block {
  width: number;
  height: number;
  /** How much higher the roof is on the right. */
  pitch: number;
  eaves: number;
  draft: Pose;
  placed: Pose;
}

export interface Room extends Block {
  skin: Skin;
  pale: boolean;
  door: Opening;
  /** As built in the draft: every one its own size. */
  windows: Opening[];
}

const pose = (x: number, y: number, lean = 0): Pose => ({ x, y, lean });
const opening = (x: number, sill: number, width: number, height: number): Opening => ({ x, sill, width, height });

/** Every room is the same bay. The draft hides it; the last step shows it. */
const HEIGHT = 116;
const BAY = 28;
const MARGIN = 13;
const FULL = MARGIN * 2 + BAY * 3 + 14;
const SHORT = FULL - BAY;

export const ROOM_IDS = ["d", "c", "b", "a"] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** Listed from the back of the drawing to the front. */
export const rooms: Record<RoomId, Room> = {
  d: {
    width: SHORT, height: HEIGHT, pitch: 11, eaves: 9, skin: "wide-battens", pale: false,
    door: opening(54, 0, 30, 58),
    windows: [opening(10, 72, 20, 26), opening(38, 82, 13, 13), opening(12, 26, 32, 18)],
    draft: pose(86, -142, 10), placed: pose(-7, LEVELS[1] - HEIGHT),
  },
  c: {
    width: FULL, height: HEIGHT, pitch: 14, eaves: 9, skin: "battens", pale: true,
    door: opening(78, 0, 34, 58),
    windows: [opening(12, 34, 28, 56), opening(50, 88, 14, 18), opening(78, 72, 14, 30), opening(48, 32, 20, 18)],
    draft: pose(-52, -126, -13), placed: pose(131, LEVELS[2]),
  },
  b: {
    width: FULL, height: HEIGHT, pitch: 0, eaves: 0, skin: "boards", pale: true,
    door: opening(12, 0, 34, 58),
    windows: [opening(58, 68, 20, 34), opening(84, 88, 30, 13), opening(92, 24, 14, 40), opening(58, 24, 24, 18)],
    draft: pose(38, -26, 11), placed: pose(7, LEVELS[1]),
  },
  a: {
    width: FULL, height: HEIGHT, pitch: 9, eaves: 9, skin: "stone", pale: true,
    door: opening(76, 0, 34, 58),
    windows: [opening(12, 72, 36, 26), opening(60, 86, 14, 14), opening(18, 24, 18, 26), opening(98, 84, 10, 10)],
    draft: pose(-146, 10, -7), placed: pose(-167, LEVELS[0]),
  },
};

export const TOWER_IDS = ["twin", "tower"] as const;
export type TowerId = (typeof TOWER_IDS)[number];

const TOWER = { width: 50, height: 380, pitch: 10, eaves: 7 };
export const TOWER_TOP = -TOWER.height - TOWER.pitch;
/** The same tower, built twice. The twin ends up inside the other one. */
export const towers: Record<TowerId, Block> = {
  twin: { ...TOWER, draft: pose(-206, 4, -11), placed: pose(-254, 0) },
  tower: { ...TOWER, draft: pose(14, -40, 8), placed: pose(-80, 0) },
};

/** One window for the whole house: same size, same height, one bay apart. */
const sharedWindow = (index: number) => opening(MARGIN + index * BAY, 66, 14, 36);

/* ---------- Things only the draft needed ---------- */

export interface Leftover {
  path: string;
  draft: Pose;
  /** After sorting: still standing there, holding nothing. */
  placed: Pose;
  /** Degrees it turns while falling. */
  spin: number;
}

const pole = (length: number) => `M0 0V${-length}`;
const ladder = (length: number) => {
  const rungs = Array.from({ length: Math.floor(length / 8) }, (_, i) => `M-5 ${-6 - i * 8}h10`);
  return `M-5 0V${-length}M5 0V${-length}${rungs.join("")}`;
};
const stairs = (steps: number, direction: 1 | -1) => {
  const run = 9 * direction;
  return `M0 0${`v-6h${run}`.repeat(steps)}M0 -20L${run * steps} ${-20 - 6 * steps}M0 0v-20M${run * steps} ${-6 * steps}v-20`;
};

export const leftovers: Leftover[] = [
  { path: pole(140), draft: pose(-262, 6, 14), placed: pose(-300, 6, 13), spin: -60 },
  { path: pole(92), draft: pose(150, -124, -10), placed: pose(62, -188, -9), spin: 60 },
  { path: pole(38), draft: pose(110, -106, 4), placed: pose(114, -262), spin: -70 },
  { path: pole(38), draft: pose(134, -118, 12), placed: pose(160, -266), spin: 70 },
  { path: ladder(126), draft: pose(-92, -26, 14), placed: pose(-116, 0, 8), spin: -46 },
  { path: ladder(90), draft: pose(160, -140, -12), placed: pose(48, -188, -9), spin: 40 },
  { path: stairs(7, -1), draft: pose(194, -150, -6), placed: pose(26, -312), spin: 44 },
  { path: stairs(6, 1), draft: pose(-284, -150, 7), placed: pose(-229, -132), spin: -46 },
];

/** A room nobody asked for, propped up on a roof. */
export const shed: Block & { spin: number } = {
  width: 60, height: 44, pitch: 8, eaves: 6, spin: 34, draft: pose(150, -246, -13), placed: pose(138, -302),
};

/* ---------- Paths ---------- */

export const wallPath = ({ width, height, pitch }: Block) => `M0 0V${-height}L${width} ${-height - pitch}V0Z`;

export function roofPath({ width, height, pitch, eaves }: Block, thickness = 6) {
  const drop = (pitch / width) * eaves;
  return polygon([
    [-eaves, -height + drop - 1],
    [width + eaves, -height - pitch - drop - 1],
    [width + eaves, -height - pitch - drop - 1 - thickness],
    [-eaves, -height + drop - 1 - thickness],
  ]);
}

/** The shadow the roof throws on the wall. */
export const eavesPath = ({ width, height, pitch }: Block) =>
  polygon([[0, -height], [width, -height - pitch], [width, -height - pitch + 8], [0, -height + 8]]);

export function skinPath({ width, height, pitch }: Block, skin: Skin) {
  let d = "";
  if (skin === "boards") {
    for (let y = 7; y < height; y += 7) d += `M0 ${-y}H${width}`;
  } else if (skin === "stone") {
    const course = 9;
    for (let row = 0; row * course < height; row++) {
      if (row) d += `M0 ${-row * course}H${width}`;
      for (let x = (row % 2 ? 8 : 17) + ((row * 5) % 7); x < width; x += 17 + ((row * 3 + x) % 5)) d += `M${x} ${-row * course}v${-course}`;
    }
  } else {
    const gap = skin === "battens" ? 6 : 8;
    for (let x = gap; x < width; x += gap) d += `M${x} 0V${round(-height - (pitch * x) / width)}`;
  }
  return d;
}

/** The stairs inside a tower, climbing from wall to wall. */
export function towerStairsPath() {
  const steps = 9;
  const rise = 3.4;
  const tread = 38 / steps;
  const flights = Math.floor((TOWER.height - 40) / (steps * rise));
  let d = "M6 0";
  for (let flight = 0; flight < flights; flight++) d += `h${round(flight % 2 ? -tread : tread)}v${-rise}`.repeat(steps);
  return d;
}

export const openingPath = ({ x, sill, width, height }: Opening) =>
  `M${round(x)} ${round(-sill)}h${round(width)}v${round(-height)}h${round(-width)}Z`;

export const mullionPath = ({ x, sill, width, height }: Opening) =>
  `M${round(x + width / 2)} ${round(-sill)}v${round(-height)}M${round(x)} ${round(-sill - height * 0.62)}h${round(width)}`;

/** A window on its way from its own odd size (0) to the shared one (1). */
export function windowAt(room: Room, index: number, shared: number): Opening {
  const own = room.windows[index];
  const same = sharedWindow(index);
  return {
    x: lerp(own.x, same.x, shared),
    sill: lerp(own.sill, same.sill, shared),
    width: lerp(own.width, same.width, shared),
    height: lerp(own.height, same.height, shared),
  };
}

/** A door leaf turning on its left edge, seen from the front: edge-on at 0, shut at 1. */
export function leafPath({ x, width, height }: Opening, shut: number) {
  const angle = ((1 - shut) * Math.PI) / 2;
  const free = x + width * Math.cos(angle);
  const near = 9 * Math.sin(angle);
  return polygon([[x, 0], [free, near], [free, -height - near], [x, -height]]);
}

/** Light falling out of an open doorway on to the ground in front of it. */
export const spillPath = ({ x, width }: Opening) =>
  polygon([[x, 0], [x + width, 0], [x + width + 26, 44], [x - 26, 44]]);

export function transformOf(width: number, { x, y, lean }: Pose, lift = 0) {
  return `translate(${round(x)}px, ${round(y - lift)}px) rotate(${Math.round(lean * 100) / 100}deg) translate(${-width / 2}px, 0px)`;
}

export const between = (from: Pose, to: Pose, t: number): Pose => ({
  x: lerp(from.x, to.x, t),
  y: lerp(from.y, to.y, t),
  lean: lerp(from.lean, to.lean, t),
});
