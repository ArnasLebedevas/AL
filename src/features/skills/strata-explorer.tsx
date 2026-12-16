"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { strata as Strata } from "@/content/profile";
import { InView } from "@/shared/motion/in-view";
import type { buildStrata } from "./strata-geometry";

/* Geology-map fills: layers are told apart by pattern, not colour alone. */
const PATTERNS: Record<string, React.ReactNode> = {
  frontend: <circle cx="5" cy="5" r="1.3" />,
  mobile: <path d="M0 10L10 0" strokeWidth="1.2" />,
  cms: <path d="M5 0v10" strokeWidth="1.1" />,
  backend: <path d="M0 5h10" strokeWidth="1.2" />,
  cloud: (
    <path d="M0 2.5h10M0 7.5h10M5 2.5v5M0 7.5v2.5M10 0v2.5" strokeWidth="1" />
  ),
};

interface Props {
  strata: typeof Strata;
  geometry: ReturnType<typeof buildStrata>;
}

export function StrataExplorer({ strata, geometry }: Props) {
  const [active, setActive] = useState(strata[0].id);
  const current = strata.find((s) => s.id === active)!;

  return (
    <div className="shell grid-cols gap-y-(--s-7)">
      <InView
        className="strata col-span-full md:col-span-7 self-start"
        amount={0.3}
      >
        {/* Box sized exactly to the SVG, so label percentages map onto layers
            even when the grid row is taller than the diagram. */}
        <div className="relative">
          <svg
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            className="block w-full h-auto"
            aria-hidden
          >
            <defs>
              {strata.map((s) => (
                <pattern
                  key={s.id}
                  id={`strata-${s.id}`}
                  width="10"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <g fill="var(--ink)" stroke="var(--ink)">
                    {PATTERNS[s.id]}
                  </g>
                </pattern>
              ))}
            </defs>
            {geometry.shapes.map((shape, i) => (
              <g
                key={shape.id}
                className={cn("stratum", active === shape.id && "is-active")}
                style={{ "--i": i } as React.CSSProperties}
                onPointerEnter={() => setActive(shape.id)}
              >
                <path d={shape.d} className="stratum-base" />
                <path
                  d={shape.d}
                  fill={`url(#strata-${shape.id})`}
                  className="stratum-fill"
                />
              </g>
            ))}
            <path d={geometry.surface} className="strata-surface" fill="none" />
          </svg>
          {/* Labels are HTML over the SVG, so they keep a readable size when the
            diagram scales down on small screens. */}
          {geometry.shapes.map((shape, i) => (
            <span
              key={shape.id}
              aria-hidden
              className={cn(
                "stratum-label t-mono",
                active === shape.id && "is-active",
              )}
              style={
                {
                  "--i": i,
                  left: `${(geometry.labelX / geometry.width) * 100}%`,
                  top: `${(shape.labelY / geometry.height) * 100}%`,
                } as React.CSSProperties
              }
            >
              {strata[i].group}
            </span>
          ))}
        </div>
      </InView>

      <div className="col-span-full md:col-span-5 lg:col-span-4 lg:col-start-9">
        <ul className="strata-legend t-small" role="list">
          {strata.map((s) => (
            <li
              key={s.id}
              className={cn(
                "border-t border-line",
                active === s.id && "is-active",
              )}
            >
              <button
                type="button"
                className="grid grid-cols-[1.25rem_1fr] gap-x-3 gap-y-1 w-full py-(--s-3) pl-(--s-3) pr-(--s-2) text-left cursor-pointer"
                aria-pressed={active === s.id}
                onClick={() => setActive(s.id)}
                onFocus={() => setActive(s.id)}
                onPointerEnter={() => setActive(s.id)}
                data-cursor="Inspect"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="size-5 border border-line-strong row-span-2"
                  aria-hidden
                >
                  <rect width="20" height="20" fill={`url(#strata-${s.id})`} />
                </svg>
                <span className="font-semibold">{s.group}</span>
                <span className="text-ink-muted">{s.items.join(", ")}</span>
                <span className="sr-only">. {s.usedAt}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-(--s-6) min-h-[6em]" aria-hidden>
          <p className="t-h3 font-display">{current.role}</p>
          <p className="t-small text-ink-muted mt-(--s-2)">{current.usedAt}</p>
        </div>
      </div>
    </div>
  );
}
