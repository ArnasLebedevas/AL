import type { Metadata } from "next";
import Link from "next/link";
import { person } from "@/content/profile";
import { CvSheet } from "@/features/cv/cv-sheet";
import { Monogram } from "@/shared/brand/monogram";

export const metadata: Metadata = {
  title: "CV",
  description: `One-page CV of ${person.name}, ${person.title} in ${person.location}.`,
  alternates: { canonical: "/cv" },
  openGraph: { title: `CV — ${person.name}, ${person.title}`, url: "/cv" },
};

export default function CvPage() {
  return (
    <main className="cv-page">
      <nav className="cv-toolbar shell" aria-label="CV">
        <Link href="/" className="link link-tap t-small font-semibold flex items-center gap-3">
          <Monogram className="size-7" />
          Back to the site
        </Link>
        <a href={person.cv} className="btn" download>
          Download PDF
        </a>
      </nav>
      <CvSheet />
    </main>
  );
}
