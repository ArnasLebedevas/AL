"use client";

import { scrollToId } from "@/shared/motion/smooth-scroll";

export function BackToTop() {
  return (
    <a
      href="#top"
      className="link link-tap font-semibold"
      onClick={(e) => {
        e.preventDefault();
        scrollToId("top");
      }}
    >
      Back to top
    </a>
  );
}
