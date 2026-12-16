"use client";

import { useRef, useState } from "react";

/**
 * The email address is the headline of the contact section. Pressing it copies
 * the address and says so, in place, for sighted and screen-reader users alike.
 */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number>(undefined);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };

  const [user, domain] = email.split("@");

  return (
    <div>
      <button
        type="button"
        onClick={copy}
        data-cursor="Copy"
        data-state={state}
        className="contact-email text-left cursor-pointer font-display"
        aria-describedby="copy-hint"
      >
        <span className="sr-only">Copy email address </span>
        <span className="contact-email-text">
          {user}
          <wbr />@{domain}
        </span>
      </button>
      <p id="copy-hint" className="t-small text-ink-muted mt-(--s-3) min-h-[1.5em]" aria-live="polite">
        {state === "copied" && <span className="text-accent-ink font-semibold">Copied to your clipboard.</span>}
        {state === "failed" && "Couldn't reach the clipboard. Select the address to copy it."}
        {state === "idle" && "Press the address to copy it."}
      </p>
    </div>
  );
}
