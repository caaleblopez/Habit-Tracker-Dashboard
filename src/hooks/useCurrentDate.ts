import { useEffect, useState } from 'react';

/**
 * Live current date, refreshed every minute. A plain `new Date()` at
 * render time would technically satisfy "auto-updates from the system
 * clock" too, but only on re-render — this guarantees the navbar rolls
 * over to the next day on its own even if nothing else in the app
 * triggers a re-render around midnight.
 */
export function useCurrentDate(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  return now;
}