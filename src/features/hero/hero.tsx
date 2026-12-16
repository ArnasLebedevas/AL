import { Fragment } from "react";
import Image from "next/image";
import { hero, person } from "@/content/profile";
import { GridRef } from "@/shared/motion/grid-ref";
import { HeroCta } from "./hero-cta";
import { TerrainMap } from "@/shared/brand/terrain-map";
import { HeroTile } from "./hero-tile";

const PHOTO_SIZES = "(min-width: 1280px) 420px, (min-width: 900px) 38vw, (min-width: 600px) 45vw, 72vw";

/** Splits the headline into masked words so it can rise once on load. */
function Headline({ text }: { text: string }) {
  return (
    <h1 className="t-display hero-statement" aria-label={text}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          <span className="word-mask" aria-hidden>
            <span className="word" style={{ "--i": i } as React.CSSProperties}>
              {word}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </h1>
  );
}

export function Hero() {
  return (
    <section
      id="top"
      className="hero relative pt-[calc(var(--header-h)+var(--s-8))] pb-(--s-9) md:min-h-svh md:flex md:flex-col md:justify-center"
    >
      <div className="shell grid-cols gap-y-(--s-7) items-center">
        <div className="col-span-full md:col-span-7 lg:col-span-8">
          <GridRef
            value="A1"
            label={hero.label}
            className="mb-(--s-6) hero-fade"
          />
          <Headline text={hero.headline} />
          <div className="hero-fade mt-(--s-6)">
            <p className="t-body measure text-ink-muted">{hero.intro}</p>
            {person.availability && (
              <p className="t-small mt-(--s-3) flex items-center gap-3 font-semibold">
                <span className="status-dot" aria-hidden />
                {person.availability}
              </p>
            )}
            <div className="mt-(--s-6) flex flex-wrap items-center gap-x-(--s-6) gap-y-(--s-4)">
              <HeroCta label={hero.cta} href={person.cvPage} />
              <a
                href={`mailto:${person.email}`}
                className="link link-tap t-small font-semibold"
              >
                {person.email}
              </a>
            </div>
          </div>
        </div>

        {/* The hero photo, printed as a map sheet with a graduated neatline. The
            portrait is a cutout standing on its own contour map, the summit
            behind the head. */}
        <HeroTile className="hero-tile col-span-full max-sm:w-[min(72%,17rem)] sm:max-md:w-[min(45%,18rem)] max-md:justify-self-center md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
          <div className="sheet">
            <div className="frame hero-tile-frame aspect-[4/5]">
              <TerrainMap name="portrait" className="hero-terrain absolute inset-0" />
              <Image
                src="/images/portrait-cutout.webp"
                alt={`Portrait of ${person.name}`}
                fill
                preload
                fetchPriority="high"
                sizes={PHOTO_SIZES}
                quality={90}
                className="photo hero-photo object-cover"
              />
            </div>
          </div>
          <figcaption className="t-mono text-ink-muted flex flex-wrap justify-between gap-x-4 mt-(--s-2) whitespace-nowrap">
            <span>Base: Vilnius</span>
            <span aria-hidden>
              {person.coordinates.lat} {person.coordinates.lon}
            </span>
          </figcaption>
        </HeroTile>
      </div>
    </section>
  );
}
