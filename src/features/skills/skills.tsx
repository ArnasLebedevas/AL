import { headings, strata, usedAtWork } from "@/content/profile";
import { SectionHeading } from "@/shared/layout/section-heading";
import { StrataExplorer } from "./strata-explorer";
import { stoneOutline } from "./stone";
import { rockOutline } from "./strata-geometry";

const layers = strata.map((layer, i) => {
  const from: "left" | "right" = i % 2 ? "right" : "left";
  const stones = layer.items.map((name, k) => ({ name, outline: stoneOutline(i, k), work: usedAtWork(name) }));
  return { ...layer, from, rock: rockOutline(i, from), stones };
});

export type Layer = (typeof layers)[number];

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="skills">
      {/* The dark ground runs behind every layer: it is what shows until a layer lands on it. */}
      <div className="ground skills-ground" data-theme="dark" aria-hidden />
      <div className="skills-head text-ink" data-theme="dark" data-ground="dark">
        <SectionHeading id="skills" {...headings.skills} className="shell md:[&_h2]:max-w-none" />
      </div>
      <StrataExplorer layers={layers} />
    </section>
  );
}
