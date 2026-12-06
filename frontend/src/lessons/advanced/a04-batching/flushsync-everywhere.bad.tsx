// Lesson a04, Bad variant "flushSync everywhere": every one of the three
// updates is wrapped in its own flushSync, so each update gets its own
// synchronous render (docs/architecture/lessons-m15-spec.md section a04;
// docs/architecture/lesson-spec.md sections 2 and 5). Three state changes in
// one click produce three renders instead of one. Typed TypeScript: no `any`.
import { useRef, useState } from '@lab/react';
import { flushSync } from 'react-dom';

export function FlushSyncEverywhere() {
  // Three counters, so every update really changes its state and React has a
  // reason to render each time.
  const [clicks, setClicks] = useState(0);
  const [updates, setUpdates] = useState(0);
  const [stamps, setStamps] = useState(0);

  const renders = useRef(0);
  renders.current += 1;

  function runFlushingEveryUpdate() {
    // The bug: a separate flushSync per update. Each call commits and renders
    // before the next update is queued, so one click becomes three renders.
    flushSync(() => {
      setClicks((value) => value + 1);
    });
    flushSync(() => {
      setUpdates((value) => value + 1);
    });
    flushSync(() => {
      setStamps((value) => value + 1);
    });
  }

  return (
    <div>
      <h3>Ops Dashboard: flushSync around every update</h3>
      <p>
        Click the button once. Clicks, updates and stamps each move by one, but
        the render count jumps by three, because each flushSync forces its own
        synchronous render. With StrictMode on, each of those renders runs twice
        in development, so the count jumps by six; turn it off to count the
        three commits. Batching would have done the same work in a single render.
      </p>
      <p>{`Renders: ${renders.current}`}</p>
      <p>{`Clicks: ${clicks}`}</p>
      <p>{`Updates applied: ${updates}`}</p>
      <p>{`Stamps: ${stamps}`}</p>
      <button type="button" onClick={runFlushingEveryUpdate}>
        Run three updates with flushSync
      </button>
      <p>
        Why: flushSync does exactly what its name says, it flushes the queued
        update immediately instead of waiting for the end of the event. That is
        useful when the very next line must read the new DOM, and wasteful when
        nothing needs the DOM in between: the browser pays for three renders and
        three commits where one would do.
      </p>
    </div>
  );
}
