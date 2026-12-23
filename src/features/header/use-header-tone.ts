"use client";

import { useEffect, type RefObject } from "react";

type Tone = "paper" | "dark" | "ochre";

const paint = (bar: HTMLElement, tone: Tone) => {
  if (bar.dataset.tone === tone) return;
  // The cut already made the change, so the bar must not fade between tones after it.
  bar.style.transition = "none";
  bar.dataset.tone = tone;
  if (tone === "dark") bar.dataset.theme = "dark";
  else delete bar.dataset.theme;
  void bar.offsetWidth;
  bar.style.transition = "";
};

/**
 * Gives the two bars of the header the tones of the page beneath them, from the
 * data-ground stretches, and cuts the copy where one stretch ends. Written
 * straight to the DOM: this runs on every scrolled frame.
 */
export function useHeaderTone(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = root.current;
    if (!header) return;
    const [bar, copy] = header.querySelectorAll<HTMLElement>(".header-bar");
    const map = document.querySelector(".landscape-map");
    let frame = 0;

    const update = () => {
      frame = 0;
      const height = bar.offsetHeight;
      let above: Tone = "paper";
      let below: Tone | null = null;
      let edge = height;
      for (const el of document.querySelectorAll<HTMLElement>("[data-ground]")) {
        const { top, bottom } = el.getBoundingClientRect();
        const tone = el.dataset.ground as Tone;
        if (top <= 0 && bottom > 0) above = tone;
        else if (top > 0 && top < height) [below, edge] = [tone, top];
      }
      // The page can end with the next stretch half under the bar; there it wins, so the bar is never left in two halves.
      if (below && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) [above, below] = [below, null];
      paint(bar, above);
      const split = below !== null && below !== above;
      if (split && below) paint(copy, below);
      copy.style.clipPath = split ? `inset(${edge}px 0 0)` : "";
      copy.toggleAttribute("data-shown", split);
      // Clear over the map while it is at rest; paper as soon as the land starts to slide underneath.
      header.toggleAttribute("data-clear", map !== null && window.scrollY < 6);
    };
    const queue = () => (frame ||= requestAnimationFrame(update));

    update();
    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
    };
  }, [root]);
}
