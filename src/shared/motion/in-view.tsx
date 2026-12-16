"use client";

import { useEffect, useRef } from "react";

interface Props extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "figure" | "section" | "ol" | "ul";
  /** How far up from the bottom of the viewport (0..1) the element must come before it reveals. */
  amount?: number;
}

/**
 * Sets data-inview once the element arrives. CSS decides what that means for
 * each kind of element (lines draw, images unmask); there is deliberately no
 * shared "fade up". Server HTML carries no attribute, so without JS nothing is
 * hidden; elements already on screen at hydration are left as they are.
 */
export function InView({ as: Tag = "div", amount = 0.25, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      el.dataset.inview = "true";
      return;
    }
    el.dataset.inview = "false";
    // A shrunk root (not a threshold) so tall elements still trigger on short screens.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.inview = "true";
        observer.disconnect();
      },
      { rootMargin: `0px 0px ${-amount * 100}% 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [amount]);

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} {...rest}>
      {children}
    </Tag>
  );
}
