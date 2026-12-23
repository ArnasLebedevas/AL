"use client";

import { useRef } from "react";
import { scrollToId } from "@/shared/motion/smooth-scroll";
import { HeaderBar } from "./header-bar";
import { SiteMenu } from "./site-menu";
import { useActiveSection } from "./use-active-section";
import { useHeaderTone } from "./use-header-tone";

/**
 * The bar is drawn twice. The first takes the tone of the stretch of page at its
 * top edge, the second, an inert copy, the tone at its bottom edge, and is cut
 * exactly where the two stretches meet. So the nav is legible on both sides of a
 * boundary while it passes, and the bar has no seam of its own.
 */
export function Header() {
  const active = useActiveSection();
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  useHeaderTone(root);

  // Links are /#id so they also work from other routes (e.g. the 404 page).
  const go = (id: string) => (e: React.MouseEvent) => {
    menu.current?.close();
    if (scrollToId(id)) e.preventDefault();
  };

  return (
    <header ref={root} className="site-header">
      <HeaderBar active={active} go={go} onMenu={() => menu.current?.showModal()} />
      <HeaderBar active={active} copy />
      <SiteMenu ref={menu} go={go} />
    </header>
  );
}
