"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

const subscribe = (cb: () => void) => {
  const m = matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** True when the visitor asked for less motion. Server render assumes motion is fine. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => false,
  );
}

const finePointerQuery = "(hover: hover) and (pointer: fine)";
const subscribePointer = (cb: () => void) => {
  const m = matchMedia(finePointerQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** True on mouse/trackpad devices; false on touch, where cursor effects are skipped. */
export function useFinePointer() {
  return useSyncExternalStore(
    subscribePointer,
    () => matchMedia(finePointerQuery).matches,
    () => false,
  );
}
