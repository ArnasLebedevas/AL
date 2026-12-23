import { lerp, plunge, resample, spline, type Point } from "./geometry";
import { towers, TOWER_TOP } from "./parts";

/** What the routes have to meet, in drawing units. */
export interface View {
  /** Under each tool name. */
  starts: Point[];
  /** Where the line goes on into the next section. */
  exit: Point;
  /** Straight down through the ground, or out through the tunnel when the notes stand below. */
  leave: "ground" | "tunnel";
}

/** One route in its four shapes: tangled, sorted, direct, shared. Equal point counts, so they blend. */
export type Route = Point[][];

/** Enough for the tightest loop; every point costs time in every frame. */
const POINTS = 84;
const TUNNEL_FLOOR = 56;

const TANGLED: Point[][] = [
  [[-190, -372], [-292, -262], [-250, -120], [-120, -122], [30, -250], [150, -214], [172, -92], [40, 4], [-120, -8], [-222, 10], [-150, 34]],
  [[-60, -376], [30, -290], [-60, -258], [-240, -232], [-286, -90], [-200, -118], [-40, -120], [120, -40], [184, -120], [110, -300], [0, -120], [-50, 26]],
  [[60, -386], [150, -330], [60, -266], [-120, -290], [-170, -190], [-100, -100], [100, -150], [188, -200], [150, -20], [-10, 20]],
  [[168, -372], [180, -270], [60, -300], [-20, -330], [-150, -240], [-90, -120], [-30, -60], [130, -100], [180, -60], [70, 0], [-20, 30]],
];
const SORTED: Point[][] = [
  [[-258, -404], [-276, -310], [-240, -200], [-150, -170], [-122, -250], [-190, -300], [-262, -240], [-272, -110], [-180, -140], [-92, -170], [-90, 14]],
  [[-150, -410], [-74, -340], [-110, -230], [-200, -210], [-250, -300], [-180, -350], [-100, -290], [-140, -180], [-250, -160], [-160, -136], [-74, -90], [-78, 16]],
  [[40, -412], [-30, -360], [-96, -350], [-160, -260], [-110, -160], [-64, -230], [20, -340], [86, -290], [60, -190], [84, -100], [30, -40], [-66, 18]],
  [[160, -404], [186, -330], [120, -286], [40, -330], [-70, -300], [-170, -330], [-150, -220], [-66, -150], [-96, -60], [-60, 20]],
];

/** Below the house: how a route at `x` gets from the floor to the exit. */
function wayOut({ exit, leave }: View, x: number, lane: number): Point[] {
  if (leave === "ground") return plunge([x, 8], exit, 0.5);
  const y = TUNNEL_FLOOR + lane * 4.5;
  const [exitX, exitY] = exit;
  // Lanes keep their order around the corner and only then become one line.
  return [[x, 8], [x, y - 12], [x - 3, y - 3], [x - 12, y], [exitX + 24, y], [exitX + 7, y + 7], [exitX, y + 24], [exitX, exitY]];
}

export function planRoutes(view: View): Route[] {
  return view.starts.map((start, i) => {
    const lane = i - 1.5;
    const wild = (through: Point[]) => {
      const lead: Point = [start[0], lerp(start[1], through[0][1], 0.4)];
      const last = through[through.length - 1];
      const loops = spline([start, lead, ...through]);
      return resample([...loops, ...wayOut(view, last[0], lane).filter(([, y]) => y > last[1])], POINTS);
    };
    const direct = (x: number) => resample([...plunge(start, [x, TOWER_TOP - 6], 0.6), ...wayOut(view, x, lane)], POINTS);
    const own = i < 2 ? towers.twin : towers.tower;
    return [
      wild(TANGLED[i]),
      wild(SORTED[i]),
      direct(own.placed.x + (i % 2 ? 6 : -6)),
      direct(towers.tower.placed.x + lane * 9),
    ];
  });
}

/** `at` counts shapes: 1.5 is halfway from sorted to direct. A little past a whole number is an overshoot, not an error. */
export function routeAt(route: Route, at: number): Point[] {
  const from = Math.min(route.length - 2, Math.max(0, Math.floor(at)));
  const t = at - from;
  if (t === 0) return route[from];
  if (t === 1) return route[from + 1];
  return route[from].map(([x, y], i) => [lerp(x, route[from + 1][i][0], t), lerp(y, route[from + 1][i][1], t)]);
}

const STRANDS = [-2, -1, 1, 2];

/** The thin lines that travel with a route from the tool's name to the house and close in on it. */
export function strandLines(points: Point[], spread: number): Point[][] {
  const arrival = points.findIndex(([, y]) => y > TOWER_TOP);
  const lead = points.slice(0, Math.max(3, arrival + 1));
  return STRANDS.map((strand) =>
    lead.map(([x, y], i) => [x + strand * spread * (1 - (i / (lead.length - 1)) * 0.66), y]),
  );
}
