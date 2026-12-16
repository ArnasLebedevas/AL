"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { person, sections } from "@/content/profile";
import { Monogram } from "@/shared/brand/monogram";
import { scrollToId } from "@/shared/motion/smooth-scroll";
import { ThemeToggle } from "./theme-toggle";
import { useActiveSection } from "./use-active-section";

export function Header() {
  const active = useActiveSection();
  const menuRef = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Links are /#id so they also work from other routes (e.g. the 404 page).
  const go = (id: string) => (e: React.MouseEvent) => {
    menuRef.current?.close();
    if (scrollToId(id)) e.preventDefault();
  };

  return (
    <header className="site-header fixed inset-x-0 top-0 z-40">
      <div className="shell flex items-center justify-between h-(--header-h)">
        <Link href="/" onClick={go("top")} className="header-logo -m-2 p-2" aria-label={`${person.initials}, ${person.name}: back to top`}>
          <Monogram className="size-7" />
        </Link>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-7 t-small">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`/#${s.id}`}
                  onClick={go(s.id)}
                  aria-current={active === s.id ? "true" : undefined}
                  className={cn("link py-2", active === s.id ? "text-ink" : "text-ink-muted")}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button
            type="button"
            className="md:hidden t-small h-11 px-3 -mr-3 cursor-pointer"
            aria-haspopup="dialog"
            aria-controls="mobile-menu"
            aria-expanded={menuOpen}
            onClick={() => {
              menuRef.current?.showModal();
              setMenuOpen(true);
            }}
          >
            Menu
          </button>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden />

      <dialog ref={menuRef} id="mobile-menu" className="mobile-menu" aria-label="Menu" onClose={() => setMenuOpen(false)}>
        <div className="shell flex items-center justify-between h-(--header-h)">
          <Monogram className="size-7" />
          <button type="button" className="t-small h-11 px-3 -mr-3 cursor-pointer" onClick={() => menuRef.current?.close()}>
            Close
          </button>
        </div>
        <nav className="shell pt-8" aria-label="Sections, menu">
          <ul>
            {sections.map((s, i) => (
              <li key={s.id} style={{ "--i": i } as React.CSSProperties}>
                <a href={`/#${s.id}`} onClick={go(s.id)} className="mobile-menu-link flex items-baseline gap-4 py-3 border-b border-line">
                  <span className="t-mono text-ink-muted" aria-hidden>{s.grid}</span>
                  <span className="t-h1 font-display">{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <a href={`mailto:${person.email}`} className="link-prose t-body mt-8 inline-block">
            {person.email}
          </a>
        </nav>
      </dialog>
    </header>
  );
}
