"use client";

import { scrollToId } from "@/shared/motion/smooth-scroll";
import { DEPTH, heightOn, nameMonth, runningIn, UNIT, type Profile } from "./profile";
import { useRidgeMarker } from "./use-ridge-marker";

interface Props {
  profile: Profile;
  /** Indexes of the highlighted roles. */
  active: number[];
  /** Month under the marker, or null while it is away. */
  month: number | null;
  onMonth: (month: number | null) => void;
  onHold: (role: number | null) => void;
}

const percent = (n: number) => `${n * 100}%`;
const at = (x: number, y: number) => ({ left: percent(x), top: percent(1 - y) });

export function Ridge({ profile, active, month, onMonth, onHold }: Props) {
  const { roles, span } = profile;
  const { marker, handlers, showMonth } = useRidgeMarker(profile, onMonth);
  const shown = month ?? span - 1;
  const count = runningIn(profile, shown).length;
  const reading = `${count} ${count === 1 ? "role" : "roles"}`;

  return (
    <figure className="ridge" aria-labelledby="ridge-caption" {...handlers}>
      <figcaption id="ridge-caption" className="sr-only">
        Chart of time worked from {roles[0].year} to today, rising through {roles.map((r) => r.label).join(", ")}.
        Details follow.
      </figcaption>

      <svg className="ridge-drawing" viewBox={`0 0 ${UNIT} ${UNIT}`} preserveAspectRatio="none" aria-hidden>
        <defs>
          <path id="ridge-line" d={profile.line} vectorEffect="non-scaling-stroke" />
          <path id="ridge-land" d={profile.land} />
          <linearGradient id="ridge-glow" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={UNIT + DEPTH}>
            <stop offset="0.2" className="ridge-glow-top" />
            <stop offset="1" className="ridge-glow-end" />
          </linearGradient>
          <clipPath id="ridge-drawn">
            <rect className="ridge-front" x={-UNIT} y={-UNIT} width={UNIT * 3} height={UNIT * 3} />
          </clipPath>
          {roles.map((r) => (
            <clipPath key={r.id} id={`${r.id}-stretch`}>
              <rect x={r.x * UNIT} y={-UNIT} width={((r.to - r.from) / span) * UNIT} height={UNIT * 3} />
            </clipPath>
          ))}
        </defs>

        <g data-theme="dark">
          <use href="#ridge-land" className="ridge-land ridge-rise" />
          {roles.map((r, i) => (
            <g key={r.id} clipPath={`url(#${r.id}-stretch)`} className="ridge-stretch" data-active={active.includes(i)}>
              <use href="#ridge-land" fill="url(#ridge-glow)" className="ridge-rise" />
            </g>
          ))}
          {profile.depths.map(({ d, base }) => (
            <path key={base} d={d} data-base={base} className="ridge-depth" vectorEffect="non-scaling-stroke" />
          ))}
          {roles.map((r, i) => (
            <g key={r.id} className="ridge-shaft" data-active={active.includes(i)}>
              <g className="ridge-rise">
                <path
                  className="ridge-shaft-upper"
                  d={`M${r.x * UNIT} ${(1 - heightOn(profile, r.x)) * UNIT}V${UNIT}`}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
              <path
                className="ridge-shaft-lower"
                d={`M${r.x * UNIT} ${UNIT}V${UNIT + DEPTH}`}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </g>

        <use href="#ridge-line" className="ridge-cut ridge-rise" />
        <g clipPath="url(#ridge-drawn)">
          <use href="#ridge-line" className="ridge-accent ridge-rise" />
        </g>
        {roles.map((r, i) => (
          <g key={r.id} clipPath={`url(#${r.id}-stretch)`} className="ridge-stretch" data-active={active.includes(i)}>
            <use href="#ridge-line" className="ridge-accent ridge-accent-strong ridge-rise" />
          </g>
        ))}
      </svg>

      <ol className="ridge-pins" role="list">
        {roles.map((r, i) => (
          <li key={r.id} className="ridge-pin" style={at(r.x, heightOn(profile, r.x))} data-active={active.includes(i)}>
            <a
              href={`#${r.id}`}
              className="ridge-label t-mono"
              onClick={(e) => scrollToId(r.id) && e.preventDefault()}
              onFocus={() => onHold(i)}
              onBlur={() => onHold(null)}
            >
              {r.label} <span className="ridge-year">{r.year}</span>
            </a>
            <span className="ridge-stem" aria-hidden />
            <span className="ridge-dot" aria-hidden />
          </li>
        ))}
        <li className="ridge-pin ridge-pin-now" style={at(1, 1)}>
          <span className="ridge-label t-mono">
            Now <span className="ridge-year">{nameMonth(profile, span - 1).slice(-4)}</span>
          </span>
          <span className="ridge-stem" aria-hidden />
          <span className="ridge-dot" aria-hidden />
        </li>
      </ol>

      {/* A native slider gives keyboards and screen readers the same reading as the pointer. */}
      <input
        type="range"
        className="ridge-range sr-only"
        aria-label="Month on the career line"
        aria-valuetext={`${nameMonth(profile, shown)}, ${reading}`}
        min={0}
        max={span - 1}
        defaultValue={span - 1}
        onFocus={(e) => {
          showMonth(e.currentTarget.valueAsNumber);
          // The input is a pixel at the top; what it moves can be anywhere on the ridge.
          e.currentTarget.closest("figure")?.scrollIntoView({ block: "center" });
        }}
        onChange={(e) => showMonth(e.currentTarget.valueAsNumber)}
        onBlur={() => onMonth(null)}
      />
      <div ref={marker} className="ridge-marker" data-on={month !== null} aria-hidden>
        <span className="ridge-marker-dot" />
        <p className="ridge-marker-label t-mono" data-theme="dark">
          {nameMonth(profile, shown)}
          <span className="block">{reading}</span>
        </p>
      </div>
    </figure>
  );
}
