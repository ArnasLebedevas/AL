"use client";

import { Magnetic } from "@/shared/motion/magnetic";

export function HeroCta({ label, href }: { label: string; href: string }) {
  return (
    <Magnetic>
      <a href={href} className="btn hero-cta">
        {label}
      </a>
    </Magnetic>
  );
}
