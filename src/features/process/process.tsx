import { headings, process } from "@/content/profile";
import { SectionHeading } from "@/shared/layout/section-heading";
import { InView } from "@/shared/motion/in-view";

/** A real sequence, so it is numbered; each step's rule pays out in turn. */
export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="section">
      <SectionHeading id="process" {...headings.process} />
      <InView as="ol" amount={0.3} className="process shell grid-cols gap-y-(--s-7)">
        {process.map((step, i) => (
          <li key={step.title} className="col-span-full sm:col-span-4 md:col-span-3" style={{ "--i": i } as React.CSSProperties}>
            <div className="flex items-center gap-(--s-3) mb-(--s-5)" aria-hidden>
              <span className="t-mono text-accent-ink">{i + 1}</span>
              <span className="process-rule" />
            </div>
            <h3 className="t-h3">{step.title}</h3>
            <p className="t-small text-ink-muted mt-(--s-3) max-w-[34ch]">{step.body}</p>
          </li>
        ))}
      </InView>
    </section>
  );
}
