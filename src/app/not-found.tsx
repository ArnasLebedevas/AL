import Link from "next/link";
import { Header } from "@/features/header/header";
import { Footer } from "@/features/footer/footer";
import { LandscapeStill } from "@/features/landscape/landscape-still";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="landscape hero" data-ground="paper">
          <div className="shell hero-text">
            <h1 className="t-h1">This page doesn&apos;t exist.</h1>
            <p className="t-body text-ink-muted hero-intro">
              The link may be out of date, or the address mistyped. Everything is on the home page.
            </p>
            <div className="hero-actions">
              <Link href="/" className="btn">
                Go to the home page
              </Link>
            </div>
          </div>
          <div className="landscape-map">
            <LandscapeStill />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
