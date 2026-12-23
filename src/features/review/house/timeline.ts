import { gsap } from "@/shared/motion/gsap";
import { leftovers, ROOM_IDS, TOWER_IDS, type RoomId, type TowerId } from "./parts";

/* Everything here runs from 0 to 1, except `lift` (drawing units) and a route's `at` (which of its shapes). */

interface Standing {
  /** From its place in the draft to its own place. */
  settled: number;
  lift: number;
}

interface RoomState extends Standing {
  /** Light in the doorway while nothing closes it. */
  open: number;
  shut: number;
  bolted: number;
  /** Its own odd windows turning into the shared one. */
  shared: number;
  lit: number;
}

interface LeftoverState {
  settled: number;
  fallen: number;
}

export interface HouseState {
  cut: number;
  levels: { drawn: number; gone: number };
  rooms: Record<RoomId, RoomState>;
  towers: Record<TowerId, Standing>;
  /** The twin tower on its way into the other one. */
  merged: number;
  leftovers: LeftoverState[];
  shed: LeftoverState;
  routes: { at: number }[];
  /** Security turns the light down, so that every open doorway shows. */
  dusk: number;
  tunnel: { open: number; gate: number };
  warmth: number;
}

const record = <Key extends string, Value>(keys: readonly Key[], value: () => Value) =>
  Object.fromEntries(keys.map((key) => [key, value()])) as Record<Key, Value>;

/** Everything as the draft leaves it. */
export function draftState(): HouseState {
  return {
    cut: 0,
    levels: { drawn: 0, gone: 0 },
    rooms: record(ROOM_IDS, () => ({ settled: 0, lift: 0, open: 0, shut: 0, bolted: 0, shared: 0, lit: 0 })),
    towers: record(TOWER_IDS, () => ({ settled: 0, lift: 0 })),
    merged: 0,
    leftovers: leftovers.map(() => ({ settled: 0, fallen: 0 })),
    shed: { settled: 0, fallen: 0 },
    routes: Array.from({ length: 4 }, () => ({ at: 0 })),
    dusk: 0,
    tunnel: { open: 0, gate: 0 },
    warmth: 0,
  };
}

/** One timeline through all five states, one label per step. Its playhead alone decides what is drawn, so jumps and reversals always land. */
export function buildTimeline(state: HouseState, onUpdate: () => void) {
  const tl = gsap.timeline({ paused: true, onUpdate, defaults: { ease: "power3.inOut" } });
  tl.addLabel(stepLabel(0), 0);

  // Architecture: the ground is cut, then each part is lifted out of the pile and set down in its own place.
  tl.to(state.levels, { drawn: 1, duration: 0.9, ease: "power2.inOut" }, 0);
  tl.to(state, { cut: 1, duration: 0.8 }, 0.05);
  const { rooms, towers } = state;
  [towers.twin, rooms.a, towers.tower, rooms.b, rooms.c, rooms.d].forEach((part, i) => {
    const at = 0.1 + i * 0.12;
    tl.to(part, { settled: 1, duration: 0.95, ease: "power2.inOut" }, at);
    tl.to(part, { lift: 26, duration: 0.55, ease: "power2.out" }, at);
    tl.to(part, { lift: 0, duration: 0.42, ease: "power2.in" }, at + 0.62);
    // The jolt of something heavy touching down.
    tl.to(part, { lift: 2.5, duration: 0.09, ease: "power1.out" }, at + 1.04);
    tl.to(part, { lift: 0, duration: 0.11, ease: "power1.in" }, at + 1.13);
  });
  tl.to([state.shed, ...state.leftovers], { settled: 1, duration: 0.9, stagger: 0.05 }, 0.3);
  tl.to(state.routes, { at: 1, duration: 1.3, stagger: 0.08 }, 0.2);
  tl.addLabel(stepLabel(1));

  // Security: the light goes down and every way in shows. The doors shut one after another, and then the one nobody thought about.
  const dusk = tl.duration();
  const doors = [rooms.a, rooms.b, rooms.d, rooms.c];
  tl.to(state, { dusk: 1, duration: 0.45, ease: "power1.inOut" }, dusk);
  tl.to(state.levels, { gone: 1, duration: 0.6, ease: "power2.inOut" }, dusk);
  tl.to(doors, { open: 1, duration: 0.3, ease: "power2.out", stagger: 0.04 }, dusk + 0.1);
  doors.forEach((door, i) => {
    const at = dusk + 0.65 + i * 0.22;
    tl.to(door, { shut: 1, duration: 0.32, ease: "power2.in" }, at);
    tl.to(door, { open: 0, duration: 0.05, ease: "none" }, at + 0.3);
    tl.to(door, { bolted: 1, duration: 0.14, ease: "power3.out" }, at + 0.34);
  });
  tl.to(state.tunnel, { open: 1, duration: 0.22, ease: "power2.out" }, dusk + 1.75);
  tl.to(state.tunnel, { gate: 1, duration: 0.5, ease: "bounce.out" }, dusk + 2.15);
  tl.to(state.tunnel, { open: 0, duration: 0.3, ease: "power1.out" }, dusk + 2.4);
  tl.addLabel(stepLabel(2));

  // Clean code: whatever holds nothing falls away, and the routes are pulled tight.
  const clean = tl.duration();
  tl.to(state, { dusk: 0, duration: 0.4, ease: "none" }, clean);
  tl.to([...state.leftovers, state.shed], { fallen: 1, duration: 0.7, ease: "power1.in", stagger: 0.05 }, clean + 0.05);
  tl.to(state.routes, { at: 2, duration: 1.1, ease: "back.inOut(1.1)", stagger: 0.07 }, clean + 0.25);
  tl.addLabel(stepLabel(3));

  // Reusability: two towers become one, one window goes everywhere, and one light comes on in every room.
  const reuse = tl.duration();
  tl.to(state, { merged: 1, duration: 0.95 }, reuse);
  tl.to(state.routes, { at: 3, duration: 0.95 }, reuse);
  const upwards = [rooms.a, rooms.b, rooms.c, rooms.d];
  tl.to(upwards, { shared: 1, duration: 0.7, stagger: 0.09 }, reuse + 0.3);
  tl.to(upwards, { lit: 1, duration: 0.3, ease: "power1.out", stagger: 0.1 }, reuse + 1.1);
  tl.to(state, { warmth: 1, duration: 0.6, ease: "power1.out" }, reuse + 1.1);
  tl.addLabel(stepLabel(4));
  return tl;
}

export const stepLabel = (step: number) => `step-${step}`;
