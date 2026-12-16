import { about, certificates, education, person } from "@/content/profile";
import Image from "next/image";
import { SectionHeading } from "@/shared/layout/section-heading";
import { InView } from "@/shared/motion/in-view";

export function About() {
  const facts = [
    { term: "Based in", detail: `${person.location}, working remotely` },
    ...education.map((e) => ({ term: "Education", detail: `${e.title}, ${e.school}, ${e.period}`, href: null as string | null })),
    ...certificates.map((c) => ({ term: "Certificate", detail: c.title, href: c.href })),
    { term: "Off hours", detail: about.offHours },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <SectionHeading id="about" title={about.title} />
      <div className="shell grid-cols gap-y-(--s-7)">
        <div className="col-span-full md:col-span-9 md:col-start-4 lg:col-span-5 lg:col-start-4 grid gap-(--s-4) t-body measure">
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {/* Same 4:5 map sheet as the hero photo; it unrolls when it arrives. */}
        <InView
          as="figure"
          amount={0.3}
          className="about-sheet col-span-full max-sm:w-[min(72%,17rem)] sm:max-md:w-[min(45%,18rem)] max-md:justify-self-center md:col-span-5 md:col-start-4 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 self-start"
        >
          <div className="sheet">
            <div className="frame relative aspect-[4/5]">
              <Image
                src="/images/summit.webp"
                alt={`${person.name} on a mountain ridge at sunset, pointing across the valley`}
                fill
                sizes="(min-width: 1280px) 420px, (min-width: 900px) 38vw, (min-width: 600px) 45vw, 72vw"
                quality={90}
                className="photo object-cover"
              />
            </div>
          </div>
        </InView>
        <dl className="col-span-full md:col-span-9 md:col-start-4 lg:col-span-5 lg:col-start-4 lg:row-start-2 grid gap-(--s-3) t-small">
          {facts.map((f) => (
            <div key={f.term + f.detail} className="grid grid-cols-[7.5rem_1fr] gap-x-(--s-4) border-t border-line pt-(--s-3)">
              <dt className="text-ink-muted">{f.term}</dt>
              <dd>
                {"href" in f && f.href ? (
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
    </section>
  );
}
