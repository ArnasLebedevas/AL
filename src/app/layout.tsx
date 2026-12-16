import "../styles/index.css";

import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible_Next, Martian_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { person, site, skills } from "@/content/profile";
import { ThemeScript } from "@/shared/theme/theme-script";
import { palette, paletteCss } from "@/shared/theme/palette";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
  // No metric overrides exist for this family yet; fall back to a close system face.
  adjustFontFallback: false,
  fallback: ["Verdana", "system-ui", "sans-serif"],
});

const martian = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(person.url),
  title: { default: site.title, template: `%s | AL — ${person.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  authors: [{ name: person.name, url: person.url }],
  icons: {
    icon: [{ url: "/mark.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: person.url,
    siteName: `AL — ${person.name}`,
    locale: "en_GB",
    type: "profile",
    firstName: "Arnas",
    lastName: "Lebedevas",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: palette.light.bg,
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.title,
  url: person.url,
  email: `mailto:${person.email}`,
  image: `${person.url}/images/portrait-cutout.webp`,
  address: { "@type": "PostalAddress", addressLocality: "Vilnius", addressCountry: "LT" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Vilniaus kolegija" },
  knowsAbout: skills.flatMap((s) => s.items),
  sameAs: person.links.map((l) => l.href),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${atkinson.variable} ${martian.variable}`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: paletteCss }} />
        <ThemeScript />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
