// Lesson b18, Bad variant 2: the same stopwatch, but the resize effect
// forgets to remove its window listener. Every mount adds another listener,
// and unmount leaves them behind (docs/architecture/lesson-spec.md section 5).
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
    const handle = setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);

    return () => clearInterval(handle);
  }, []);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    // bad: no cleanup, so the listener is never removed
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
