import Image from "next/image";
import { about, certificates, education, person } from "@/content/profile";
import { SectionHeading } from "@/shared/layout/section-heading";
import { AboutMotion } from "./about-motion";
import { panorama } from "./panorama";

const range = panorama();

const facts: { term: string; detail: string; href?: string | null }[] = [
  { term: "Based in", detail: `${person.location}, working remotely` },
  ...education.map((e) => ({ term: "Education", detail: `${e.title}, ${e.school}, ${e.period}` })),
  ...certificates.map((c) => ({ term: "Certificate", detail: c.title, href: c.href })),
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="about" data-ground="paper">
      <AboutMotion>
        <div className="shell">
          <div className="about-text">
            <SectionHeading id="about" title={about.title} />
            <div className="about-story t-body">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="about-facts t-small">
              {facts.map((f) => (
                <div key={f.term + f.detail} className="about-fact">
                  <dt className="text-ink-muted">{f.term}</dt>
                  <dd>
                    {f.href ? (
                      <a href={f.href} className="link-prose" target="_blank" rel="noopener noreferrer">
                        {f.detail}
                      </a>
                    ) : (
                      f.detail
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="about-scene">
          <svg viewBox={range.viewBox} className="about-range" fill="none" aria-hidden>
            <path d={range.minor} className="landscape-minor" />
            <path d={range.major} className="landscape-major" />
          </svg>
          <Image
            src="/images/summit-open.webp"
            alt={`${person.name} on a mountain ridge at sunset, pointing across the valley`}
            width={1040}
            height={1300}
            sizes="(min-width: 1440px) 604px, (min-width: 900px) 42vw, (min-width: 600px) 416px, 68vw"
            quality={90}
            className="about-photo"
          />
        </div>
      </AboutMotion>
    </section>
  );
}
