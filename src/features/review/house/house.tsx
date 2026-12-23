import { memo, type CSSProperties, type Ref } from "react";
import { smoothLine } from "./geometry";
import { earthPath, layerPath, LAYERS, LEVELS } from "./land";
import { roomWindows } from "./paint";
import {
  eavesPath, leafPath, leftovers, mullionPath, openingPath, roofPath, rooms, shed, skinPath, spillPath, TOWER_IDS, towers,
  towerStairsPath, transformOf, wallPath, type RoomId, type TowerId,
} from "./parts";
import { planRoutes, routeAt, strandLines } from "./routes";

/** The view of the still. The tool names stand above it in four equal columns. */
const STILL = { left: -336, top: -470, width: 560, height: 570 };

const stillRoutes = planRoutes({
  starts: [1, 3, 5, 7].map((eighth) => [STILL.left + (STILL.width * eighth) / 8, STILL.top]),
  exit: [STILL.left + 4, STILL.top + STILL.height],
  leave: "tunnel",
}).map((route) => routeAt(route, 3));

const TUNNEL = "M-310 34H-116V8H-100V34H-55V76H-322Z";
const TUNNEL_RUNGS = Array.from({ length: 7 }, (_, i) => `M-112 ${68 - i * 8}h8`).join("");
const GATE = "M-298 34v42M-289 34v42M-280 34v42M-271 34v42M-303 46h37M-303 64h37";

/** The leftovers in front of the rooms: the ladders and the stairs. The poles stand behind. */
const FIRST_IN_FRONT = 4;

/**
 * The house in section, drawn finished. React renders it once; from then on
 * paint.ts owns every attribute and style that changes.
 */
export const House = memo(function House({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <>
      <span className="house-lamp" />
      <span className="house-lamp house-warmth" />
      <svg
        ref={ref}
        className="house"
        viewBox={`${STILL.left} ${STILL.top} ${STILL.width} ${STILL.height}`}
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="house-soil" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-20" y2="100">
            <stop offset="0" className="house-stop-deep" />
            <stop offset="1" className="house-stop-deep" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="house-fade" data-part="fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="62" y2="100">
            <stop offset="0" className="house-stop-earth" stopOpacity="0" />
            <stop offset="1" className="house-stop-earth" />
          </linearGradient>
          <linearGradient id="house-spill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" className="house-stop-glow" stopOpacity="0.75" />
            <stop offset="1" className="house-stop-glow" stopOpacity="0" />
          </linearGradient>
          {(["line", "index", "surface"] as const).map((kind) => (
            // The hill comes out of the dark on the left, next to the text.
            <linearGradient key={kind} id={`house-${kind}`} gradientUnits="userSpaceOnUse" x1="-420" x2="-325" y1="0" y2="0">
              <stop offset="0" className={`house-stop-${kind}`} stopOpacity="0" />
              <stop offset="1" className={`house-stop-${kind}`} />
            </linearGradient>
          ))}
        </defs>
        <g data-part="camera">
          <g data-part="levels" className="house-levels" style={{ visibility: "hidden" }}>
            {[...LEVELS, rooms.d.placed.y].map((y) => (
              <path key={y} d={`M-400 ${y}H330`} />
            ))}
          </g>
          <g className="house-layer">
            <path data-part="earth" className="house-earth" d={earthPath(1)} />
            {Array.from({ length: LAYERS }, (_, i) => LAYERS - 1 - i).map((layer) => (
              <path
                key={layer}
                data-part={`layer-${layer}`}
                className="house-contour"
                data-kind={layer === 0 ? "surface" : layer % 4 === 0 ? "index" : "line"}
                d={layerPath(layer, 1)}
                opacity={layer === 0 ? 1 : 1 - layer / (LAYERS + 1)}
              />
            ))}
            {/* Below its gradient the fade is solid, so the land is gone wherever the scene ends. */}
            <rect className="house-fade" x="-1600" y="20" width="3600" height="900" />
          </g>
          <path className="house-tunnel" d={TUNNEL} />
          <path data-part="tunnel-light" className="house-glow" d={TUNNEL} style={{ opacity: 0 }} />
          <path className="house-rungs" d={TUNNEL_RUNGS} />
          <Leftovers from={0} to={FIRST_IN_FRONT} />
          {TOWER_IDS.map((id) => (
            <Tower key={id} id={id} />
          ))}
          <Shed />
          <Routes />
          <Room id="d" />
          <Room id="c" />
          <Room id="b" />
          <Room id="a" />
          <Leftovers from={FIRST_IN_FRONT} to={leftovers.length} />
          <g data-part="gate" className="house-gate">
            <path d={GATE} />
            <path d={GATE} />
          </g>
        </g>
      </svg>
    </>
  );
});

function Routes() {
  const ids = stillRoutes.map((_, i) => i);
  // All casings first: where the routes meet, none may cut another.
  return (
    <g data-part="routes" className="house-routes house-layer">
      {ids.map((i) => (
        <path key={i} data-part={`strands-${i}`} className="house-strands" d={strandLines(stillRoutes[i], 12).map(smoothLine).join("")} />
      ))}
      {ids.map((i) => (
        <path key={i} data-part={`casing-${i}`} className="house-casing" pathLength={1} d={smoothLine(stillRoutes[i])} />
      ))}
      {ids.map((i) => (
        <path key={i} data-part={`route-${i}`} className="house-route" pathLength={1} d={smoothLine(stillRoutes[i])} />
      ))}
      <path data-part="pulse" className="house-pulse" pathLength={1} />
    </g>
  );
}

function Tower({ id }: { id: TowerId }) {
  const tower = towers[id];
  return (
    <g data-part={id} data-theme="light" className="house-layer" style={{ transform: transformOf(tower.width, towers.tower.placed) }}>
      <path className="house-wall" d={wallPath(tower)} />
      <path className="house-skin" data-strong="" d={towerStairsPath()} />
      <path className="house-shade" d={eavesPath(tower)} />
      <path className="house-dusk" d={wallPath(tower)} />
      <path className="house-roof" d={roofPath(tower)} />
    </g>
  );
}

function Room({ id }: { id: RoomId }) {
  const room = rooms[id];
  const { door } = room;
  const windows = roomWindows(id, 1);
  const holes = windows.map(openingPath).join("");
  const latch = `M${door.x + door.width - 15} -27h22`;
  return (
    <g data-part={`room-${id}`} data-theme="light" className="house-layer" style={{ transform: transformOf(room.width, room.placed) }}>
      <path className="house-wall" data-pale={room.pale ? "" : undefined} d={wallPath(room)} />
      <path className="house-skin" d={skinPath(room, room.skin)} />
      <path className="house-shade" d={eavesPath(room)} />
      {(id === "b" || id === "d") && <path data-part="cast" className="house-shade" d={`M0 0V${-room.height}H9V0Z`} />}
      <path data-part="windows" className="house-hole" d={holes} />
      <path data-part="lights" className="house-glow" d={holes} />
      <path data-part="mullions" className="house-mullions" d={windows.map(mullionPath).join("")} />
      <path className="house-dusk" d={wallPath(room)} />
      <path className="house-roof" d={roofPath(room)} />
      <path data-part="spill" className="house-spill" d={spillPath(door)} style={{ opacity: 0 }} />
      <path className="house-hole" d={openingPath(door)} />
      <path data-part="doorway-light" className="house-glow" d={openingPath(door)} style={{ opacity: 0 }} />
      <path data-part="leaf" className="house-leaf" d={leafPath(door, 1)} />
      <path data-part="bolt" className="house-bolt" d={latch} />
      {id === "d" && <path className="house-rail" d="M96 -16H124M103 0v-16M110 0v-16M117 0v-16M124 0v-16" />}
    </g>
  );
}

function Shed() {
  const fallen: CSSProperties = { transform: transformOf(shed.width, shed.placed), opacity: 0 };
  return (
    <g data-part="shed" data-theme="light" className="house-layer" style={fallen}>
      <path className="house-wall" d={wallPath(shed)} />
      <path className="house-skin" d={skinPath(shed, "battens")} />
      <path className="house-hole" d="M19 -10h22v-22h-22Z" />
      <path className="house-dusk" d={wallPath(shed)} />
      <path className="house-roof" d={roofPath(shed)} />
    </g>
  );
}

function Leftovers({ from, to }: { from: number; to: number }) {
  return leftovers.slice(from, to).map((item, i) => (
    <g key={i} data-part={`leftover-${from + i}`} className="house-leftover house-layer" style={{ transform: transformOf(0, item.placed), opacity: 0 }}>
      <path d={item.path} />
      <path d={item.path} />
    </g>
  ));
}
