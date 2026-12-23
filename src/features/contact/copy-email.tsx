"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_OK, onArrival, useGSAP } from "@/shared/motion/gsap";
import { letterField } from "./letter-field";

/**
 * Width of the current address in its own font size, so CSS alone can fit it to
 * the column on first paint. Another address only needs the measurement below.
 */
const EMS = 9.973;

/**
 * The email address is the headline of the contact section. Pressing it copies
 * the address and says so, in place, for sighted and screen-reader users alike.
 */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number>(undefined);
  const ref = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      const line = lineRef.current;
      if (!live || !line) return;
      const ems = line.offsetWidth / parseFloat(getComputedStyle(line).fontSize);
      ref.current?.style.setProperty("--ems", ems.toFixed(3));
    });
    return () => {
      live = false;
      window.clearTimeout(timer.current);
    };
  }, [email]);

  const { contextSafe } = useGSAP(
    () => {
      const line = lineRef.current!;
      const letters = gsap.utils.toArray<HTMLElement>(".email-letter", line);

      onArrival(line, (tl) => tl.fromTo(letters, { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.022 }), "top 92%");

      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => letterField(line, letters));
    },
    { scope: ref, dependencies: [email], revertOnUpdate: true },
  );

  /** A ripple running out from the pressed letter: the address has left the page. */
  const ripple = contextSafe((x: number) => {
    if (!matchMedia(MOTION_OK).matches) return;
    const letters = gsap.utils.toArray<HTMLElement>(".email-letter", lineRef.current);
    // Keyboard presses have no position; start those in the middle.
    const from = x ? letters.findIndex((l) => l.getBoundingClientRect().right >= x) : -1;
    gsap.fromTo(
      letters,
      { yPercent: 0 },
      {
        keyframes: { yPercent: [0, -13, 4, 0], easeEach: "sine.inOut" },
        duration: 0.6,
        stagger: { each: 0.022, from: from < 0 ? "center" : from },
        overwrite: "auto",
      },
    );
  });

  const copy = async (x: number) => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
      ripple(x);
    } catch {
      // Selected already, so the visitor's own copy shortcut finishes the job.
      if (lineRef.current) getSelection()?.selectAllChildren(lineRef.current);
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };

  return (
    <div ref={ref} className="email" style={{ "--ems": EMS } as React.CSSProperties}>
      <button
        type="button"
        onClick={(e) => copy(e.detail ? e.clientX : 0)}
        data-cursor="Copy"
        className="email-button"
        aria-describedby="copy-hint"
      >
        <span className="sr-only">Copy email address {email}</span>
        <span ref={lineRef} className="email-line" aria-hidden>
          {[...email].map((letter, i) => (
            <span key={i} className="email-letter">
              {letter}
            </span>
          ))}
        </span>
      </button>
      <p id="copy-hint" className="t-small mt-(--s-2) min-h-[1.5em]" aria-live="polite">
        {state === "copied" && <span className="font-semibold">Copied to your clipboard.</span>}
        {state === "failed" && "Couldn't reach the clipboard. Select the address to copy it."}
        {state === "idle" && "Press the address to copy it."}
      </p>
    </div>
  );
}
