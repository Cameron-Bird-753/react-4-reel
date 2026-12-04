// Lesson b18, Bad variant 1: the same stopwatch, but the interval effect
// forgets to stop what it started. Every mount adds another interval, and
// unmount leaves the last ones running (docs/architecture/lesson-spec.md
// section 5).
import { useEffect, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

type LapLabel = { id: string; label: string };

const LAP_FIXTURES: Record<string, LapLabel[]> = {
  '/laps': [
    { id: 'warm-up', label: 'Warm-up' },
    { id: 'steady', label: 'Steady' },
    { id: 'sprint', label: 'Sprint' },
  ],
};

export function Clock() {
  const [seconds, setSeconds] = useState(0);
  const [width, setWidth] = useState(() => window.innerWidth);
  const [laps, setLaps] = useState<string[]>([]);

  useEffect(() => {
    setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);
    // bad: no cleanup, so this interval is never cleared
  }, []);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);

    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fakeApi('/laps', { signal: controller.signal }, LAP_FIXTURES)
      .then((labels) => setLaps(labels.map((lap) => lap.label)))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return; // the cleanup aborted the request; there is nothing to show
        }
        setLaps(['Lap labels unavailable']);
      });

    return () => controller.abort();
  }, []);

  return (
    <div>
      <p>Time: {seconds} s</p>
      <p>Window width: {width} px</p>
      <p>Lap labels: {laps.length > 0 ? laps.join(' · ') : 'loading…'}</p>
    </div>
  );
}
