// Lesson b17, Bad variant 1: the interval effect has no dependency array, so
// React runs it after every render. Every tick renders the clock, which runs
// the effect again and starts a new interval; the run count grows with each
// tick instead of staying at its mount value (docs/architecture/
// lessons-m7-spec.md section b17; docs/architecture/lesson-spec.md section 5).
import { useEffect, useRef, useState } from '@lab/react';

export function NoDepsArrayClock() {
  const [seconds, setSeconds] = useState(0);
  // A ref counts the runs without scheduling another render, so the counter
  // can grow without the demo locking up. The next tick's render shows it.
  const runs = useRef(0);

  useEffect(() => {
    runs.current += 1;

    const handle = setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);

    return () => clearInterval(handle);
    // bad: there is no dependency array, so React runs this effect on every
    // render, and the cleanup plus setup happen again on every tick
  });

  return (
    <div>
      <h3>No dependency array</h3>
      <p>{`Clock: ${seconds} s`}</p>
      <p>{`Effect runs so far: ${runs.current}`}</p>
      <p>
        Without a dependency array the effect runs after every render. Each tick
        renders the clock again, so the run count goes up every second.
      </p>
    </div>
  );
}
