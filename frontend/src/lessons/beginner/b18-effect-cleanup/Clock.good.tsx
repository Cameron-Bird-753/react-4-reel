// Lesson b18, Good variant: a stopwatch that starts three things outside React
// and stops all three again. The code viewer shows this file with `@lab/react`
// rewritten to `react` (docs/architecture/lesson-spec.md section 3).
import { useEffect, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

type LapLabel = { id: string; label: string };

// Module constant, so the effects can keep an empty dependency array.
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
