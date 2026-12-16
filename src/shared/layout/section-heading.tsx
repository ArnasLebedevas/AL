import { cn } from "@/lib/utils";
import { sections } from "@/content/profile";
import { GridRef } from "@/shared/motion/grid-ref";

interface Props {
  id: (typeof sections)[number]["id"];
  title: string;
  lede?: string;
  className?: string;
}

/** Grid reference (decodes on arrival) in the left columns, title and lede beside it. */
export function SectionHeading({ id, title, lede, className }: Props) {
  const section = sections.find((s) => s.id === id)!;
  return (
    <div className={cn("shell grid-cols gap-y-(--s-3) mb-(--s-7)", className)}>
      <GridRef value={section.grid} label={section.label} className="col-span-full md:col-span-3 md:pt-[0.6em]" />
      <div className="col-span-full md:col-span-9">
        <h2 id={`${id}-title`} className="t-h2 max-w-[22ch]">
          {title}
        </h2>
        {lede && <p className="t-body text-ink-muted mt-(--s-4) measure">{lede}</p>}
      </div>
    </div>
  );
}
