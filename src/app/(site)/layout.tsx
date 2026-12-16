import { IntroMonogram } from "@/features/intro/intro-monogram";
import { Header } from "@/features/header/header";
import { Footer } from "@/features/footer/footer";
import { SmoothScroll } from "@/shared/motion/smooth-scroll";
import { ContextCursor } from "@/shared/motion/context-cursor";
import { ContourField } from "@/shared/brand/contour-field";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ContourField />
      <IntroMonogram />
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <SmoothScroll />
      <ContextCursor />
    </>
  );
}
