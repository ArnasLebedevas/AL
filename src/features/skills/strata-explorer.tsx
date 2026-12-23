"use client";

import { useRef, useState } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/shared/motion/gsap";
import { RockPattern } from "./rock-pattern";
import type { Layer } from "./skills";

/** Which layers sit on dark rock in both themes; the rest follow the page. */
const DARK = new Set(["ai", "frontend", "mobile"]);
const VEIN = "cms";

const groundOf = (id: string) => (DARK.has(id) ? "dark" : id === VEIN ? "ochre" : "paper");

export function StrataExplorer({ layers }: { layers: Layer[] }) {
  // One layer starts open, to show what picking one does.
  const [open, setOpen] = useState<string | null>(layers[0].id);
  /** The stone under the pointer. */
  const [held, setHeld] = useState<Layer["stones"][number] | null>(null);
  const openIndex = layers.findIndex((l) => l.id === open);
  const hovering = useRef(false);
  const listRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".band").forEach((band, i, all) => {
          // The crest drifts against the text for as long as the layer is on screen.
          gsap.fromTo(
            band.querySelector(".band-rock"),
            { xPercent: i % 2 ? 1.4 : -1.4 },
            {
              xPercent: i % 2 ? -1.4 : 1.4,
              ease: "none",
              scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true },
            },
          );

          // Bedrock is already there. Everything else is laid down on the way to it.
          const isBedrock = i === all.length - 1;
          if (isBedrock || band.getBoundingClientRect().top < window.innerHeight) return;
          const side = band.dataset.from === "left" ? -1 : 1;
          // The stones ride in with their layer and settle one after another.
          const stones = band.querySelectorAll<HTMLElement>(".stone");
          gsap.fromTo(
            stones,
            { y: -46, rotation: (k: number) => (k % 2 ? 9 : -7), opacity: 0 },
            {
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 0.7,
              ease: "back.out(1.5)",
              stagger: 0.08,
              delay: 0.35,
              // From here on CSS moves them, so nothing of GSAP's may stay behind.
              onComplete: () =>
                stones.forEach((s) => ["transform", "translate", "rotate", "scale", "opacity"].forEach((p) => s.style.removeProperty(p))),
              scrollTrigger: { trigger: band, start: "top 96%", once: true },
            },
          );
          gsap.fromTo(
            band.querySelector(".band-slab"),
            { xPercent: side * 150, rotation: side * -1.2 },
            {
              xPercent: 0,
              rotation: 0,
              // Played, not scrubbed: a layer must never rest half way with its name cut off.
              scrollTrigger: { trigger: band, start: "top 96%", once: true },
            },
          );
        });
      });
    },
    { scope: listRef },
  );

  return (
    <ol ref={listRef} role="list" className="strata">
      {layers.map((layer, i) => {
        const isOpen = layer.id === open;
        return (
          <li
            key={layer.id}
            className="band"
            data-layer={layer.id}
            data-from={layer.from}
            data-open={isOpen}
            data-pushed={openIndex >= 0 && i > openIndex}
            data-theme={DARK.has(layer.id) ? "dark" : undefined}
            data-ground={groundOf(layer.id)}
            style={{ "--tools": layer.items.length } as React.CSSProperties}
          >
            <div className="band-slab">
              <div className="band-lift">
                <div className="shell grid-cols band-row">
                  <h3 className="band-name t-band">
                    <button
                      type="button"
                      className="band-button"
                      aria-expanded={isOpen}
                      aria-controls={`layer-${layer.id}`}
                      data-cursor="Inspect"
                      onPointerEnter={(e) => {
                        hovering.current = e.pointerType === "mouse";
                        if (hovering.current) setOpen(layer.id);
                      }}
                      onFocus={(e) => {
                        // Presses focus too; they are handled by the click.
                        if (!e.currentTarget.matches(":focus-visible")) return;
                        setOpen(layer.id);
                        // A layer is only fully in place some way up the screen.
                        e.currentTarget.closest("li")?.scrollIntoView({ block: "center" });
                      }}
                      onClick={(e) => {
                        const byMouse = hovering.current && e.detail > 0;
                        setOpen(isOpen && !byMouse ? null : layer.id);
                      }}
                    >
                      <span
                        className="band-rock"
                        style={{
                          left: `${layer.rock.start * 100}%`,
                          width: `${layer.rock.span * 100}%`,
                          clipPath: layer.rock.clipPath,
                          "--start": layer.rock.start,
                          "--span": layer.rock.span,
                        } as React.CSSProperties}
                      >
                        <RockPattern id={layer.id} />
                      </span>
                      <span className="band-label">
                        {layer.group}
                        <span className="band-sign" aria-hidden />
                      </span>
                    </button>
                    <span className="band-role t-small">{layer.role}</span>
                  </h3>
                  <div className="band-copy">
                    <ul
                      role="list"
                      className="stones"
                      aria-label={`${layer.group}: technologies`}
                      onPointerLeave={() => setHeld(null)}
                      onClick={() => setOpen(layer.id)}
                    >
                      {layer.stones.map((stone) => (
                        <li
                          key={stone.name}
                          className="stone"
                          data-held={stone === held}
                          style={{ clipPath: stone.outline }}
                          onPointerEnter={(e) => {
                            if (e.pointerType !== "mouse") return;
                            setOpen(layer.id);
                            setHeld(stone);
                          }}
                        >
                          {stone.name}
                        </li>
                      ))}
                    </ul>
                    <p id={`layer-${layer.id}`} className="band-used t-small">
                      {held && held.work.length > 0 && layer.stones.includes(held)
                        ? `${held.name} at ${held.work.join(" and ")}.`
                        : layer.usedAt}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
