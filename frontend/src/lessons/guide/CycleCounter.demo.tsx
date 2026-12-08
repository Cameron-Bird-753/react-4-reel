// The guide's Try it demo (docs/architecture/usability-spec.md section 5.2): a
// counter whose effect starts a one-second "pretend autosave" timer, so one
// click walks the whole cycle and the timer lines stay outside it. A demo file
// per `isDemoFile`, deliberately not registered as a lesson.
import { useEffect, useState } from '@lab/react';

export function CycleCounter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // Pretend autosave: a timer outside React, so the Timeline shows
    // start/stop lines that are not a step of the cycle.
    const timer = setTimeout(() => {
      // Nothing to save in a teaching demo; the timer itself is the point.
    }, 1000);

    return () => clearTimeout(timer);
  }, [count]);

  return (
    <div>
      <h3>Cycle counter</h3>
      <p>Count: {count}</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        +1
      </button>
      <p>Each click starts a pretend autosave timer for one second.</p>
    </div>
  );
}
