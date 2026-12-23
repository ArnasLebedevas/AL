# AL: Arnas Lebedevas, portfolio and CV

Personal site of Arnas Lebedevas, Senior Software & AI Engineer (.NET and React), and a print-ready one-page CV built from the same content.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static production build
npm run lint
npm run cv:pdf     # build, then export /cv to public/Arnas-Lebedevas-CV.pdf
```

No environment variables are needed.

## Where things live

| What | Where |
|---|---|
| All copy and facts (site **and** CV) | `src/content/profile.ts` |
| All colours, both themes | `src/shared/theme/palette.ts` (inlined as CSS variables in `<head>`) |
| Type, spacing, grid, motion tokens | `src/styles/tokens.css` |
| Shared components and image treatment | `src/styles/base.css` (`.ground`, `.photo`, `.btn`, `.link`) |
| The review steps and their notes | `src/content/review.ts` |
| Section styles | next to each section, e.g. `src/features/skills/skills.css` |
| Shared motion: cursor, tooltip, page and theme transitions | `src/styles/motion.css` |
| CV layout and print rules | `src/styles/cv.css`, `src/features/cv/cv-sheet.tsx` |
| Site sections | `src/features/*` (landscape, hero, experience, review, ai, skills, about, contact) |
| Motion helpers | `src/shared/motion/*` (GSAP setup, Lenis smooth scroll, context cursor, magnetic) |
| AL mark | `src/shared/brand/monogram.tsx` (header, footer, favicon `/mark.svg`, apple icon, OG image, CV) |
| PDF export | `scripts/export-cv.mjs` |

## Design rules

The idea: the page is a journey down through a landscape. Map, ridge, underground, rock layers, daylight, contact.

- **Colour:** two neutrals (background/surface, ink, plus muted and line steps) and one ochre accent per theme. `accentText` is the AA-safe accent for text. Never write a hex value outside `palette.ts`.
- **Ground:** a dark stretch is an element with `class="ground"` and `data-theme="dark"`; every colour inside switches by itself. Each full-width stretch also has `data-ground="paper | dark | ochre"`, which tells the header what tone to take.
- **Hero picture:** `src/features/landscape`. `range.ts` builds the mountains from a few summits and seeded noise (change `SEED` for a different range), `trace.ts` turns them into lines, the lake and the sun. `range-svg.ts` writes the same drawing into the server HTML, so without JavaScript or motion the picture is complete; `range-canvas.ts` and `mount-landscape.ts` make it move.
- **Career ridge:** the height is time worked, added up from the dates in `profile.ts`. Nothing about it is decorative data.
- **Images:** natural colour (the portrait is muted slightly by `.photo`), nothing drawn over a person. About shows the mountain photo with an open sky (`summit-open.webp`, made from `summit.webp`): it has no frame, and `src/features/about/panorama.ts` carries its ridge on as drawn lines. `portrait-cutout.webp` is only named as the profile image for search engines.
- **Motion:** GSAP comes from `src/shared/motion/gsap.ts` only. Everything is visible in the server HTML, and a section may hide something only while it is still below the viewport. Transform, opacity and clip-path. Under `prefers-reduced-motion` everything is static and visible.
- **Projects:** hidden for now. See the note in `src/content/profile.ts` to bring them back.
- **Theme:** light by default; the visitor's choice from the toggle is stored in `localStorage["al-theme"]`.
- **Dependencies:** `gsap` and `@gsap/react` run the scroll scenes and the hero; `lenis` does inertial scrolling on desktop pointers. Two small pieces are adapted from Magic UI and React Bits, see `THIRD_PARTY_NOTICES.md`.

## Regenerating the CV PDF

1. Edit `src/content/profile.ts`. The site and the CV both read from it.
2. Run `npm run cv:pdf`. It builds the site, starts it on port 3999, prints `/cv` with the Chrome or Edge already installed on the machine, and writes `public/Arnas-Lebedevas-CV.pdf`.
3. The script fails if the PDF is not exactly one page. Shorten the content and run it again.
4. Commit the new PDF. The "Download PDF" button on `/cv` links to it.

To use a specific browser, set `CHROME_PATH` to its executable. The "View CV" buttons open `/cv`, where visitors can read the CV and download the PDF.

## TODO: content only you can supply

All are marked `TODO:` in `src/content/profile.ts`; nothing is invented in their place.

- A measured result (users, speed, cost, releases) for any experience bullet.
- A React Native or Flutter project, or the employer, for the Mobile skills layer.
- Confirm before publishing: the title "Senior Software & AI Engineer", the AI rules, the CV lines under "How I work", and the review notes in `src/content/review.ts`.
- "What stays out of prompts" is written but hidden (`confirmed: false`), because it is a promise about clients' data.
- The Microsoft Learn credential URL for Azure Fundamentals.
- An availability line, if you're looking (hidden while empty).
- A phone number, only if you want it public.
