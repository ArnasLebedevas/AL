import { Fragment } from "react";
import { hero, person } from "@/content/profile";
import { LandscapeCanvas } from "@/features/landscape/landscape-canvas";
import { LandscapeStill } from "@/features/landscape/landscape-still";
import { HeroCta } from "./hero-cta";

/** Each word has its own mask, so the headline can rise with the mountains word by word. */
function Headline({ text }: { text: string }) {
  return (
    <h1 className="hero-title" aria-label={text}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          <span className="hero-word" aria-hidden>
            <span style={{ "--i": i } as React.CSSProperties}>{word}</span>
          </span>{" "}
        </Fragment>
      ))}
    </h1>
  );
}

/** The message on the left, the landscape on the right; the lake runs under both. */
export function Hero() {
  return (
    <section id="top" className="landscape hero" data-ground="paper">
      <div className="shell hero-text">
        <p className="hero-byline">
          <span className="hero-name">{person.name}</span>
          <span className="text-ink-muted">{person.title}</span>
        </p>
        <Headline text={hero.headline} />
        <p className="t-body text-ink-muted hero-intro">{hero.intro}</p>
        {person.availability && (
          <p className="t-small hero-status">
            <span className="hero-status-dot" aria-hidden />
            {person.availability}
          </p>
        )}
        <div className="hero-actions">
          <HeroCta label={hero.cta} href={person.cvPage} />
          <a href={`mailto:${person.email}`} className="link link-tap t-small font-semibold">
            {person.email}
          </a>
        </div>
      </div>
      <div className="landscape-map">
        <LandscapeStill />
        <LandscapeCanvas />
      </div>
    </section>
  );
}
