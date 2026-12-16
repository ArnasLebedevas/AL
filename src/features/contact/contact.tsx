import { headings, person } from "@/content/profile";
import { GridRef } from "@/shared/motion/grid-ref";
import { Magnetic } from "@/shared/motion/magnetic";
import { CopyEmail } from "./copy-email";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section">
      <div className="shell grid-cols gap-y-(--s-6)">
        <GridRef value="D2" label="Contact" className="col-span-full md:col-span-3 md:pt-[0.6em]" />
        <div className="col-span-full md:col-span-9">
          <h2 id="contact-title" className="t-h2 max-w-[22ch]">
            {headings.contact.title}
          </h2>
          <p className="t-body text-ink-muted mt-(--s-4) measure">{headings.contact.body}</p>

          <div className="mt-(--s-7)">
            <CopyEmail email={person.email} />
          </div>

          <ul className="mt-(--s-7) flex flex-wrap items-center gap-x-(--s-6) gap-y-(--s-2) t-small" role="list">
            <li>
              <Magnetic>
                <a href={person.cvPage} className="btn" data-cursor="View">
                  View CV
                </a>
              </Magnetic>
            </li>
            <li>
              <a href={`mailto:${person.email}`} className="link link-tap font-semibold">
                Open in your mail app
              </a>
            </li>
            {person.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="link link-tap font-semibold" target="_blank" rel="noopener noreferrer">
                  {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
