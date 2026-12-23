import { cn } from "@/lib/utils";
import type { sections } from "@/content/profile";

interface Props {
  id: (typeof sections)[number]["id"];
  title: string;
  lede?: string;
  className?: string;
}

/** Section title with an optional lede. The id is what in-page navigation focuses. */
export function SectionHeading({ id, title, lede, className }: Props) {
  return (
    <div className={cn(className)}>
      <h2 id={`${id}-title`} className="t-h2 max-w-[20ch]">
        {title}
      </h2>
      {lede && <p className="t-body text-ink-muted mt-(--s-4) max-w-[46ch]">{lede}</p>}
    </div>
  );
}
