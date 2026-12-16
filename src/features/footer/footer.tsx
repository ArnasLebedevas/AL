import { person } from "@/content/profile";
import { Monogram } from "@/shared/brand/monogram";
import { BackToTop } from "./back-to-top";
import { LocalTime } from "./local-time";

export function Footer() {
  return (
    <footer className="site-footer relative overflow-hidden border-t border-line">
      <Monogram
        className="footer-mark absolute -right-[4%] -bottom-[18%] w-[min(60vw,640px)] h-auto opacity-[0.08] pointer-events-none"
        strokeWidth={2}
      />

      <div className="shell relative grid-cols gap-y-(--s-6) py-(--s-8) t-small">
        <div className="col-span-full sm:col-span-4 md:col-span-4">
          <Monogram className="size-7 mb-(--s-4)" />
          <p className="font-semibold">{person.name}</p>
          <p className="text-ink-muted">
            {person.location}, <LocalTime timeZone={person.timeZone} />
          </p>
          <p className="t-mono text-ink-muted mt-(--s-2)" aria-hidden>
            {person.coordinates.lat} {person.coordinates.lon}
          </p>
        </div>
        <div className="col-span-full md:col-span-3 md:col-start-10 md:justify-self-end md:self-end flex md:flex-col md:items-end justify-between gap-(--s-4)">
          <BackToTop />
          <p className="text-ink-muted">© {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
