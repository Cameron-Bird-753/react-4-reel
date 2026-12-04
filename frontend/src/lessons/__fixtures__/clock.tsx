// Demo fixtures for the State & leaks panel tests (engine-spec section 9).
// Both clocks start one interval in an effect; only `CleanClock` clears it.
import { useEffect, useState } from '@lab/react';

// The leaky clock never clears its interval. The fixture keeps every handle it
// started (StrictMode mounts the effect twice) so a test can stop them after it
// has checked the leak; otherwise jsdom would keep firing them.
const leakyHandles: Array<ReturnType<typeof setInterval>> = [];

export function clearLeakyIntervals(): void {
  for (const handle of leakyHandles) {
    clearInterval(handle);
  }
  leakyHandles.length = 0;
}

export function LeakyClock() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    leakyHandles.push(setInterval(() => setTick((value) => value + 1), 1000));
    // No cleanup on purpose: the panel must show this as a leak.
  }, []);

  return <p>Tick: {tick}</p>;
}

export function CleanClock() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const handle = setInterval(() => setTick((value) => value + 1), 1000);
    return () => clearInterval(handle);
  }, []);

  return <p>Tick: {tick}</p>;
}
