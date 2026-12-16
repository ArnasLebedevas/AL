"use client";

import { useEffect, useState } from "react";
import { sections } from "@/content/profile";

/** The section currently crossing the middle band of the viewport. */
export function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
          else if (entry.boundingClientRect.top > 0 && entry.target.id === elements[0]?.id) {
            setActive(null); // scrolled back up into the hero
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return active;
}
