import {
  certificates,
  education,
  experience,
  formatMonth,
  person,
  practice,
  skills,
  summary,
} from "@/content/profile";
import { Monogram } from "@/shared/brand/monogram";

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * One A4 page, always on the light palette (data-theme="light" scopes the
 * tokens), real text only so applicant-tracking systems can parse it.
 * Links print as their visible address.
 */
export function CvSheet() {
  return (
    <article className="cv-sheet" data-theme="light" aria-label={`CV of ${person.name}`}>
      <header className="cv-head">
        <div>
          <h1 className="cv-name">{person.name}</h1>
          <p className="cv-role">{person.title}</p>
        </div>
        <Monogram className="cv-mark" />
      </header>
      <ul className="cv-contact" role="list">
        <li>
          <a href={`mailto:${person.email}`}>{person.email}</a>
        </li>
        <li>{person.location}</li>
        <li>
          <a href={person.url}>{host(person.url)}</a>
        </li>
        {person.links.map((l) => (
          <li key={l.label}>
            <a href={l.href}>{l.display}</a>
          </li>
        ))}
      </ul>

      <section className="cv-section" aria-labelledby="cv-profile">
        <h2 id="cv-profile">Profile</h2>
        <p>{summary}</p>
      </section>

      <section className="cv-section" aria-labelledby="cv-experience">
        <h2 id="cv-experience">Experience</h2>
        {experience.map((r) => (
          <div key={r.company} className="cv-role-block">
            <h3 className="cv-row">
              <span>
                {r.title}, {r.company}
              </span>{" "}
              <span className="cv-meta">
                {formatMonth(r.start)} – {formatMonth(r.end)}, {r.location}
              </span>
            </h3>
            <ul className="cv-bullets">
              {r.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            {r.stack.length > 0 && <p className="cv-stack">Stack: {r.stack.join(", ")}</p>}
          </div>
        ))}
      </section>

      <section className="cv-section" aria-labelledby="cv-practice">
        <h2 id="cv-practice">How I work</h2>
        <ul className="cv-list">
          {practice.map((p) => (
            <li key={p.title}>
              <strong>{p.title}:</strong> {p.body}
            </li>
          ))}
        </ul>
      </section>

      <section className="cv-section" aria-labelledby="cv-skills">
        <h2 id="cv-skills">Skills</h2>
        <ul className="cv-skills">
          {/* The AI tools are already named, with how they are used, under "How I work". */}
          {skills.filter((s) => s.group !== "AI tools").map((s) => (
            <li key={s.group}>
              <strong>{s.group}:</strong> {s.items.join(", ")}
            </li>
          ))}
        </ul>
      </section>

      <section className="cv-section" aria-labelledby="cv-education">
        <h2 id="cv-education">Education and certificates</h2>
        {education.map((e) => (
          <p key={e.title} className="cv-row">
            <span>
              <strong>{e.title}</strong>, {e.school}
            </span>{" "}
            <span className="cv-meta">{e.period}</span>
          </p>
        ))}
        {certificates.map((c) => (
          <p key={c.title}>{c.href ? <a href={c.href}>{c.title}</a> : c.title}</p>
        ))}
      </section>
    </article>
  );
}
