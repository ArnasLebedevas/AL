"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "al-theme";
const REVEAL_MS = 720;

/** Light is the default; dark only when the visitor has chosen it (see theme-script). */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/**
 * Uncovers the new theme in a circle that grows from `origin`.
 *
 * Adapted from Magic UI "Animated Theme Toggler", circle variant.
 * https://magicui.design/docs/components/animated-theme-toggler, MIT licence.
 * See THIRD_PARTY_NOTICES.md
 */
function reveal(origin: Element, apply: () => void) {
  const root = document.documentElement;
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const { innerWidth: width, innerHeight: height } = window;
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

  // Percentages, because Chrome misplaces px values here on fractional display scales.
  // A circle's percentage radius resolves against the box's diagonal over the square root of 2.
  const centre = `${(x / width) * 100}% ${(y / height) * 100}%`;
  const radius = (reach / (Math.hypot(width, height) / Math.SQRT2)) * 100;
  const from = `circle(0% at ${centre})`;

  // The flag scopes the CSS to theme switches; the variable keeps the first frame covered.
  root.dataset.themeReveal = "";
  root.style.setProperty("--reveal-from", from);
  const transition = document.startViewTransition(apply);
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [from, `circle(${radius}% at ${centre})`] },
        { duration: REVEAL_MS, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {}); // Skipped, for example in a hidden tab: the theme has still changed.
  transition.finished
    .catch(() => {})
    .then(() => {
      delete root.dataset.themeReveal;
      root.style.removeProperty("--reveal-from");
    });
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);

  const toggle = useCallback((origin: Element) => {
    const root = document.documentElement;
    if ("themeReveal" in root.dataset) return;
    const next: Theme = read() === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {}
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && "startViewTransition" in document) reveal(origin, apply);
    else apply();
  }, []);

  return { theme, toggle };
}
