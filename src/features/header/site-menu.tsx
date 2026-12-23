import type { RefObject } from "react";
import { person, sections } from "@/content/profile";
import { Monogram } from "@/shared/brand/monogram";

interface Props {
  ref: RefObject<HTMLDialogElement | null>;
  go: (id: string) => (e: React.MouseEvent) => void;
}

/** The small-screen menu: a native dialog, so focus, Escape and the page behind it take care of themselves. */
export function SiteMenu({ ref, go }: Props) {
  return (
    <dialog ref={ref} className="site-menu" aria-label="Menu">
      <div className="shell header-row">
        <Monogram className="size-7" />
        <button type="button" className="header-button t-small" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
      <nav className="shell site-menu-nav" aria-label="Sections, menu">
        <ul>
          {sections.map((s, i) => (
            <li key={s.id} style={{ "--i": i } as React.CSSProperties}>
              <a href={`/#${s.id}`} onClick={go(s.id)} className="font-display">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={`mailto:${person.email}`} className="link-prose t-body">
          {person.email}
        </a>
      </nav>
    </dialog>
  );
}
