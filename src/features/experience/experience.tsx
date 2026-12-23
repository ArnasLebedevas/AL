import { experience, headings } from "@/content/profile";
import { SectionHeading } from "@/shared/layout/section-heading";
import { CareerStage } from "./career-stage";
import { buildProfile } from "./profile";

const roles = experience.toSorted((a, b) => a.start.localeCompare(b.start));

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title">
      <CareerStage profile={buildProfile(roles, new Date())} roles={roles}>
        <SectionHeading id="experience" {...headings.experience} className="career-heading [&_h2]:max-w-[26ch] [&_p]:max-w-[64ch]" />
      </CareerStage>
    </section>
  );
}
