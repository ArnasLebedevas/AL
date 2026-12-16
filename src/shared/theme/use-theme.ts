"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "al-theme";

/** Light is the default; dark only when the visitor has chosen it (see theme-script). */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const read = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);

  const toggle = useCallback(() => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {}
    };

    // View Transitions let CSS wipe the new theme in (motion.css). The flag on
    // <html> scopes the wipe animation to theme switches only.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && "startViewTransition" in document) {
      root.dataset.themeSwitch = "";
      const vt = document.startViewTransition(apply);
      vt.finished.catch(() => {}).then(() => delete root.dataset.themeSwitch);
    } else {
      apply();
    }
  }, []);

  return { theme, toggle };
}
