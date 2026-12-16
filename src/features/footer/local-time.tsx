"use client";

import { useEffect, useState } from "react";

/** Live local time, so visitors in other zones know when a reply is likely. */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const text = now
    ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone, timeZoneName: "short" }).format(now)
    : "--:--";

  return (
    <time className="tabular-nums" dateTime={now?.toISOString()} suppressHydrationWarning>
      {text}
    </time>
  );
}
