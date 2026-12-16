import { headings, strata } from "@/content/profile";
import { SectionHeading } from "@/shared/layout/section-heading";
import { buildStrata } from "./strata-geometry";
import { StrataExplorer } from "./strata-explorer";

export function Skills() {
  const geometry = buildStrata(strata.map((s) => ({ id: s.id, weight: s.items.length })));
  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <SectionHeading id="skills" {...headings.skills} />
      <StrataExplorer strata={strata} geometry={geometry} />
    </section>
  );
}
