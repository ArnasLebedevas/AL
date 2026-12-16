"use client";

import { useTheme } from "@/shared/theme/use-theme";

/**
 * Icon-only theme switch. The sun and moon cross-fade and rotate a quarter
 * turn; the accessible name and tooltip say what pressing it will do.
 * The visible icon shows the theme you would switch to.
 */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className="theme-toggle tooltip grid place-items-center size-11 -mr-2 cursor-pointer text-ink-muted hover:text-ink"
      data-tooltip={label}
      suppressHydrationWarning
    >
      {/* Sun: shown in dark theme (switches to light). */}
      <svg viewBox="0 0 24 24" className="theme-icon theme-icon-sun size-5" aria-hidden>
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </g>
      </svg>
      {/* Moon: shown in light theme (switches to dark). */}
      <svg viewBox="0 0 24 24" className="theme-icon theme-icon-moon size-5" aria-hidden>
        <path
          d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
