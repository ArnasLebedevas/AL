"use client";

import { Magnetic } from "@/shared/motion/magnetic";

export function HeroCta({ label, href }: { label: string; href: string }) {
  return (
    <Magnetic>
      <a href={href} className="btn" data-cursor="View">
        {label}
      </a>
    </Magnetic>
  );
}
