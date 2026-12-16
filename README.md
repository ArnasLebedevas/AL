# AL: Arnas Lebedevas, portfolio and CV

Personal site of Arnas Lebedevas, Senior Software Engineer (.NET and React), and a print-ready one-page CV built from the same content.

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
| Shared components and image treatment | `src/styles/base.css` (`.frame`, `.photo`, `.btn`, `.link`) |
| Component and motion styles | `src/styles/motion.css` |
| CV layout and print rules | `src/styles/cv.css`, `src/features/cv/cv-sheet.tsx` |
| Site sections | `src/features/*` (hero, experience, skills strata, process, about, contact) |
| Motion helpers | `src/shared/motion/*` (grid-ref decode, context cursor, magnetic, Lenis smooth scroll) |
| AL mark | `src/shared/brand/monogram.tsx` (header, footer, favicon `/mark.svg`, apple icon, OG image, CV) |
| PDF export | `scripts/export-cv.mjs` |

## Design rules

- **Colour:** two neutrals (background/surface, ink, plus muted and line steps) and one ochre accent per theme. `accentText` is the AA-safe accent for text. Never write a hex value outside `palette.ts`.
- **Images:** one art direction everywhere. Every photo is 4:5, sits in `.sheet` > `.frame` (square corners, 1px `--line-strong` neatline, graduated edge ticks, no shadow) and gets `.photo`: one grade (colour slightly muted, nothing layered over it, so skin and hair stay natural); hover develops it to the untouched photo. The hero uses the profile photo as a cutout (`public/images/portrait-cutout.webp`, transparent background) standing on its own contour map (`portrait` terrain preset, summit behind the head), which shifts against the pointer for depth. About uses the mountain photo (`public/images/summit.webp`), which unrolls when it scrolls into view.
- **Contour field:** two generated contour maps sit in a fixed layer behind the page (`src/shared/brand/contour-field.tsx`). They drift slowly and, on scroll, travel at different speeds so the lines slide across each other.
- **Hero sheet:** the photo is framed as a map sheet with graduated edge ticks. It shifts slightly with the pointer and goes to full colour on hover.
- **Motion:** intro monogram (first visit per session), headline word rise, photo unroll, section grid references that decode on arrival, the experience route drawn by scroll, strata and process reveals, a context cursor and magnetic buttons on mouse devices, and Lenis smooth scrolling. Under `prefers-reduced-motion` everything is static and visible; touch devices get no cursor, magnet or Lenis.
- **Projects:** hidden for now. See the note in `src/content/profile.ts` to bring them back.
- **Dependencies:** `lenis` is the only motion dependency (inertial scrolling on desktop pointers).
- **Theme:** light by default; the visitor's choice from the toggle is stored in `localStorage["al-theme"]`.

## Regenerating the CV PDF

1. Edit `src/content/profile.ts`. The site and the CV both read from it.
2. Run `npm run cv:pdf`. It builds the site, starts it on port 3999, prints `/cv` with the Chrome or Edge already installed on the machine, and writes `public/Arnas-Lebedevas-CV.pdf`.
3. The script fails if the PDF is not exactly one page. Shorten the content and run it again.
4. Commit the new PDF. The "Download PDF" button on `/cv` links to it.

To use a specific browser, set `CHROME_PATH` to its executable. The "View CV" buttons open `/cv`, where visitors can read the CV and download the PDF.

## TODO: content only you can supply

All are marked `TODO:` in `src/content/profile.ts`; nothing is invented in their place.

- A measured result (users, speed, cost, releases) for any experience bullet.
- The stack you used at Qubic.
- A Flutter project or employer for the Mobile skills layer.
- Whether the four Process steps describe how you work.
- The Microsoft Learn credential URL for Azure Fundamentals.
- An availability line, if you're looking (hidden while empty).
- A phone number, only if you want it public.
