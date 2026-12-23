import Link from "next/link";
import { person, sections } from "@/content/profile";
import { Monogram } from "@/shared/brand/monogram";
import { ThemeToggle } from "./theme-toggle";
import { useNavMarker } from "./use-nav-marker";

interface Props {
  active: string | null;
  go?: (id: string) => (e: React.MouseEvent) => void;
  onMenu?: () => void;
  /** The second drawing of the bar: seen, but never focused, read out or clicked. */
  copy?: boolean;
}

export function HeaderBar({ active, go, onMenu, copy }: Props) {
  const { list, marker, handlers } = useNavMarker(active);

  return (
    <div className="header-bar" data-copy={copy} inert={copy} aria-hidden={copy}>
      <div className="shell header-row">
        <Link href="/" onClick={go?.("top")} className="site-mark" aria-label={`${person.initials}, ${person.name}: back to top`}>
          <Monogram className="size-7" />
        </Link>

        <nav aria-label="Sections" className="header-nav t-small">
          <ul ref={list} {...handlers}>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`/#${s.id}`} data-id={s.id} onClick={go?.(s.id)} aria-current={active === s.id ? "true" : undefined}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <span ref={marker} className="nav-marker" aria-hidden />
        </nav>

        <div className="header-tools">
          <ThemeToggle />
          <button type="button" className="header-button t-small" aria-haspopup="dialog" onClick={onMenu}>
            Menu
          </button>
        </div>
      </div>
      <div className="header-progress" aria-hidden />
    </div>
  );
}
