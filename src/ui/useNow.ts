import { useEffect, useState } from "react";

/** Current time, refreshed every `ms` so relative labels ("in 10 min") stay fresh without impure renders. */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}
