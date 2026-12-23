"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * One line under the nav that travels: to the section being read, and to
 * whatever item is pointed at or focused, then back.
 */
export function useNavMarker(active: string | null) {
  const list = useRef<HTMLUListElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  const moveTo = useCallback((id: string | null) => {
    const line = marker.current;
    const item = id && list.current?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!line) return;
    if (!item) return line.removeAttribute("data-on");
    // First appearance grows in place; after that it travels.
    if (!line.hasAttribute("data-on")) {
      line.style.transition = "none";
      line.style.transform = `translateX(${item.offsetLeft}px) scaleX(0)`;
      void line.offsetWidth;
      line.style.transition = "";
    }
    line.dataset.on = "";
    line.style.transform = `translateX(${item.offsetLeft}px) scaleX(${item.offsetWidth / 100})`;
  }, []);

  useEffect(() => {
    moveTo(active);
    const resize = new ResizeObserver(() => moveTo(active));
    if (list.current) resize.observe(list.current);
    return () => resize.disconnect();
  }, [active, moveTo]);

  const preview = (e: React.SyntheticEvent) => {
    const id = (e.target as Element).closest<HTMLElement>("[data-id]")?.dataset.id;
    if (id) moveTo(id);
  };
  const back = () => moveTo(active);

  return { list, marker, handlers: { onPointerOver: preview, onFocus: preview, onPointerLeave: back, onBlur: back } };
}
