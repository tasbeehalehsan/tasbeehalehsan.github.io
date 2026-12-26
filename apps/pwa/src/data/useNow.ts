import { useEffect, useState } from 'react';
/** Re-renders on a timer so countdowns stay live. */
export function useNow(ms: number, active = true): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms, active]);
  return now;
}
