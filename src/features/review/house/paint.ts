import { smoothLine } from "./geometry";
import { earthPath, layerPath, MOVING_LAYERS } from "./land";
import {
  between, leafPath, leftovers, mullionPath, openingPath, ROOM_IDS, rooms, shed, TOWER_IDS, towers, transformOf, windowAt,
  type Leftover, type Pose, type RoomId,
} from "./parts";
import { routeAt, strandLines, type Route } from "./routes";
import type { HouseState } from "./timeline";

/** The routes as they are measured, and how far their thin lines stand apart. */
export interface RoutePlan {
  routes: Route[];
  spread: number;
}

const path = (scope: Element, part: string) => scope.querySelector<SVGPathElement>(`[data-part="${part}"]`)!;
const group = (scope: Element, part: string) => scope.querySelector<SVGGElement>(`[data-part="${part}"]`)!;

/** Runs `write` only when one of the numbers it depends on has changed. */
function when(inputs: () => number[], write: () => void) {
  let last: number[] = [];
  return (force: boolean) => {
    const now = inputs();
    if (!force && now.every((value, i) => value === last[i])) return;
    last = now;
    write();
  };
}

/** Falls faster and faster, turning, and is gone before it lands. */
const fall = (fallen: number) => ({ drop: fallen * fallen * 170, opacity: String(Math.min(1, 2.2 * (1 - fallen))) });

export const roomWindows = (id: RoomId, shared: number) => rooms[id].windows.map((_, i) => windowAt(rooms[id], i, shared));

/**
 * Puts a state into the drawing. Whole parts move by transform, which the
 * browser can do without drawing them again; a path is rewritten only while it
 * really changes shape.
 */
export function createPainter(svg: SVGSVGElement, state: HouseState, plan: () => RoutePlan | null) {
  const dusk = [...svg.querySelectorAll<SVGPathElement>(".house-dusk")];
  const routes = group(svg, "routes");
  const earth = path(svg, "earth");
  const layers = Array.from({ length: MOVING_LAYERS }, (_, i) => path(svg, `layer-${i}`));
  const levels = group(svg, "levels");
  const gate = group(svg, "gate");
  const tunnelLight = path(svg, "tunnel-light");
  const warmth = svg.parentElement!.querySelector<HTMLElement>(".house-warmth")!;

  const painters = [
    when(() => [state.cut], () => {
      layers.forEach((layer, i) => layer.setAttribute("d", layerPath(i, state.cut)));
      earth.setAttribute("d", earthPath(state.cut));
    }),
    when(() => [state.levels.drawn, state.levels.gone], () => {
      const { drawn, gone } = state.levels;
      levels.style.clipPath = `inset(-400px ${(1 - drawn) * 100}% -400px ${gone * 100}%)`;
      levels.style.visibility = drawn > gone ? "visible" : "hidden";
    }),
    when(() => [state.dusk], () => {
      dusk.forEach((shade) => (shade.style.opacity = String(state.dusk)));
      svg.style.setProperty("--dusk", String(state.dusk));
    }),
    when(() => [state.tunnel.open, state.tunnel.gate], () => {
      tunnelLight.style.opacity = String(state.tunnel.open);
      gate.style.transform = `scaleY(${state.tunnel.gate})`;
    }),
    when(() => [state.warmth], () => (warmth.style.opacity = String(state.warmth))),
    ...ROOM_IDS.flatMap((id) => paintRoom(group(svg, `room-${id}`), state, id)),
    ...TOWER_IDS.map((id) => {
      const el = group(svg, id);
      const { width, draft, placed } = towers[id];
      const own = state.towers[id];
      const merged = () => (id === "twin" ? state.merged : 0);
      return when(() => [own.settled, own.lift, merged()], () => {
        const pose = between(between(draft, placed, own.settled), towers.tower.placed, merged());
        el.style.transform = transformOf(width, pose, own.lift);
      });
    }),
    ...leftovers.map((item, i) => {
      const el = group(svg, `leftover-${i}`);
      return when(() => [state.leftovers[i].settled, state.leftovers[i].fallen], () => paintFall(el, 0, item, state.leftovers[i]));
    }),
    when(() => [state.shed.settled, state.shed.fallen], () => paintFall(group(svg, "shed"), shed.width, shed, state.shed)),
    ...state.routes.map((route, i) => {
      const casing = path(routes, `casing-${i}`);
      const line = path(routes, `route-${i}`);
      const strands = path(routes, `strands-${i}`);
      return when(() => [route.at], () => {
        const drawn = plan();
        if (!drawn) return;
        const points = routeAt(drawn.routes[i], route.at);
        const d = smoothLine(points);
        casing.setAttribute("d", d);
        line.setAttribute("d", d);
        strands.setAttribute("d", strandLines(points, drawn.spread).map(smoothLine).join(""));
      });
    }),
  ];

  return (force = false) => painters.forEach((paint) => paint(force));
}

function paintFall(el: SVGGElement, width: number, item: Pick<Leftover, "draft" | "placed" | "spin">, now: { settled: number; fallen: number }) {
  const { drop, opacity } = fall(now.fallen);
  const pose: Pose = between(item.draft, item.placed, now.settled);
  el.style.transform = transformOf(width, { ...pose, y: pose.y + drop, lean: pose.lean + now.fallen * item.spin });
  el.style.opacity = opacity;
}

function paintRoom(el: SVGGElement, state: HouseState, id: RoomId) {
  const room = rooms[id];
  const own = state.rooms[id];
  const parts = {
    holes: path(el, "windows"),
    lights: path(el, "lights"),
    mullions: path(el, "mullions"),
    doorway: path(el, "doorway-light"),
    spill: path(el, "spill"),
    leaf: path(el, "leaf"),
    bolt: path(el, "bolt"),
  };
  const cast = el.querySelector<SVGPathElement>('[data-part="cast"]');
  return [
    when(() => [own.settled, own.lift], () => {
      el.style.transform = transformOf(room.width, between(room.draft, room.placed, own.settled), own.lift);
      // The tower's shadow falls on the wall only once the wall stands beside it.
      if (cast) cast.style.opacity = String(Math.max(0, own.settled * 5 - 4));
    }),
    when(() => [own.shared], () => {
      const windows = roomWindows(id, own.shared);
      const holes = windows.map(openingPath).join("");
      parts.holes.setAttribute("d", holes);
      parts.lights.setAttribute("d", holes);
      parts.mullions.setAttribute("d", windows.map(mullionPath).join(""));
    }),
    when(() => [own.lit], () => (parts.lights.style.opacity = String(own.lit))),
    when(() => [own.open, own.shut, own.bolted], () => {
      parts.doorway.style.opacity = String(own.open);
      parts.spill.style.opacity = String(own.open * (1 - own.shut));
      parts.leaf.style.visibility = own.shut > 0 ? "visible" : "hidden";
      parts.leaf.setAttribute("d", leafPath(room.door, own.shut));
      parts.bolt.style.visibility = own.bolted > 0 ? "visible" : "hidden";
      parts.bolt.style.transform = `translateX(${(own.bolted - 1) * 12}px)`;
    }),
  ];
}
