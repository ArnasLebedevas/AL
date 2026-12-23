"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/shared/motion/gsap";
import { mountLandscape } from "./mount-landscape";

/** The live map. Place it inside `.landscape-map`, next to <LandscapeStill />. */
export function LandscapeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const map = canvas?.parentElement;
    if (!canvas || !map) return;
    const media = gsap.matchMedia().add(MOTION_OK, () => mountLandscape(map, canvas));
    return () => media.revert();
  }, []);

  return <canvas ref={ref} className="landscape-canvas" aria-hidden />;
}
