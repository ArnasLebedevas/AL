import Link from "next/link";
import { Header } from "@/features/header/header";
import { Footer } from "@/features/footer/footer";
import { TerrainMap } from "@/shared/brand/terrain-map";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="relative min-h-[80svh] flex items-center overflow-hidden pt-(--header-h)">
          <TerrainMap name="not-found" className="absolute inset-0 opacity-(--contour-opacity)" />
          <div className="shell relative">
            <h1 className="t-h1 max-w-[16ch]">This page doesn&apos;t exist.</h1>
            <p className="t-body text-ink-muted mt-(--s-4) measure">
              The link may be out of date, or the address mistyped. Everything is on the home page.
            </p>
            <Link href="/" className="btn mt-(--s-7)">
              Go to the home page
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
