// Lesson b18, Bad variant 3: the same stopwatch, but the lap-label request is
// neither aborted nor ignored. If the demo unmounts while the request is in
// flight, the response still calls setState afterwards
// (docs/architecture/lesson-spec.md section 5).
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

    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    // bad: nothing aborts this request and nothing ignores a late response
    fakeApi('/laps', {}, LAP_FIXTURES)
      .then((labels) => setLaps(labels.map((lap) => lap.label)))
      .catch(() => setLaps(['Lap labels unavailable']));
  }, []);

  return (
    <div>
      <p>Time: {seconds} s</p>
      <p>Window width: {width} px</p>
      <p>Lap labels: {laps.length > 0 ? laps.join(' · ') : 'loading…'}</p>
    </div>
  );
}
