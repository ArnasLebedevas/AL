import { person } from "@/content/profile";
import { Monogram } from "@/shared/brand/monogram";
import { BackToTop } from "./back-to-top";
import { LocalTime } from "./local-time";

export function Footer() {
  return (
    <footer className="ground site-footer t-small" data-theme="dark" data-ground="dark">
      <div className="shell footer-row">
        <p className="footer-name">
          <Monogram className="size-7" />
          {person.name}
        </p>
        <p className="footer-place">
          {person.location}, <LocalTime timeZone={person.timeZone} />
        </p>
        <p className="footer-coordinates t-mono" aria-hidden>
          {person.coordinates.lat} {person.coordinates.lon}
        </p>
        <p className="footer-year">© {new Date().getFullYear()}</p>
        <div className="footer-top">
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
