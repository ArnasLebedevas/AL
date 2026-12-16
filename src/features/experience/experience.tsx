import { experience, formatMonth, headings } from "@/content/profile";
import { SectionHeading } from "@/shared/layout/section-heading";
import { InView } from "@/shared/motion/in-view";
import { buildProfile } from "./profile";

export function Experience() {
  const profile = buildProfile(experience, new Date());

  return (
    <section id="experience" aria-labelledby="experience-title" className="section">
      <SectionHeading id="experience" {...headings.experience} />

      <InView as="figure" amount={0.3} className="route shell" aria-labelledby="route-caption">
        <div
          className="route-chart relative h-40 sm:h-52 md:h-64 lg:h-72"
          style={{ "--hx": profile.heading.dx, "--hy": profile.heading.dy } as React.CSSProperties}
        >
          <svg
            viewBox={`0 0 ${profile.width} ${profile.height}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden
          >
            <path d={profile.area} className="route-area" />
            <path d={profile.line} className="route-ghost" vectorEffect="non-scaling-stroke" />
            <path d={profile.line} className="route-line" vectorEffect="non-scaling-stroke" />
          </svg>
          <div aria-hidden className="route-grid">
            {profile.gridlines.map((g) => (
              <span key={g.label} className="route-gridline" style={{ "--y": g.y } as React.CSSProperties} />
            ))}
          </div>
          <ol aria-hidden className="route-points">
            {profile.waypoints.map((w, i) => (
              <li
                key={w.label + w.year}
                className="route-point"
                style={{ "--x": w.x, "--y": w.y, "--i": i } as React.CSSProperties}
              >
                <span className="route-pin" />
                <span className="route-label t-mono">
                  {w.label}
                  <span className="text-ink-muted"> {w.year}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <figcaption id="route-caption" className="sr-only">
          Chart of years worked from 2020 to today, rising through Lobasoft, SolutionLab Production and Qubic. Details
          follow.
        </figcaption>
      </InView>

      <ol className="shell mt-(--s-7)" role="list">
        {experience.map((r) => (
          <li key={r.company} className="grid-cols gap-y-(--s-3) py-(--s-5) border-t border-line">
            <div className="col-span-full md:col-span-3">
              <p className="t-mono text-ink-muted">
                {formatMonth(r.start)} – {formatMonth(r.end)}
              </p>
              <p className="t-small text-ink-muted">{r.location}</p>
            </div>
            <div className="col-span-full md:col-span-9 lg:col-span-7">
              <h3 className="t-h3">{r.company}</h3>
              <p className="t-small font-semibold text-accent-ink">{r.title}</p>
              <ul className="mt-(--s-4) grid gap-(--s-2) t-body text-ink-muted" role="list">
                {r.highlights.map((h) => (
                  <li key={h} className="bullet">
                    {h}
                  </li>
                ))}
              </ul>
              {r.stack.length > 0 && (
                <p className="t-small text-ink-muted mt-(--s-4)">
                  <span className="sr-only">Stack: </span>
                  {r.stack.join(", ")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
