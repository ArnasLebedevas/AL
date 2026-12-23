import { headings, person } from "@/content/profile";
import { Magnetic } from "@/shared/motion/magnetic";
import { ContactRise } from "./contact-rise";
import { CopyEmail } from "./copy-email";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="ground contact" data-theme="dark" data-ground="dark">
      <ContactRise />
      <div className="shell">
        <h2 id="contact-title" className="t-h2 max-w-[22ch]">
          {headings.contact.title}
        </h2>

        <CopyEmail email={person.email} />

        <p className="t-body mt-(--s-4) measure">{headings.contact.body}</p>

        <ul className="mt-(--s-6) flex flex-wrap items-center gap-x-(--s-6) gap-y-(--s-4) t-small" role="list">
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
    </section>
  );
}
