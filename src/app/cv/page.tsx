import type { Metadata } from "next";
import { person } from "@/content/profile";
import { CvSheet } from "@/features/cv/cv-sheet";
import { Monogram } from "@/shared/brand/monogram";

export const metadata: Metadata = {
  title: "CV",
  description: `One-page CV of ${person.name}, ${person.title} in ${person.location}.`,
  alternates: { canonical: "/cv" },
  openGraph: { title: `CV — ${person.name}, ${person.title}`, url: "/cv" },
};

// A plain link, not next/link: a full navigation lets the sheet close back into its button
// (cross-document view transition, see motion.css).
const HOME = "/";

export default function CvPage() {
  return (
    <main className="cv-page">
      <nav className="cv-toolbar shell" aria-label="CV">
        <a href={HOME} className="link t-small font-semibold flex min-h-11 items-center gap-3">
          <Monogram className="size-7" />
          Back to the site
        </a>
        <a href={person.cv} className="btn" download>
          Download PDF
        </a>
      </nav>
      <CvSheet />
    </main>
  );
}
