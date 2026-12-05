// Lesson i11, Bad variant: a heavy loop inside useLayoutEffect
// (docs/architecture/lessons-m14-spec.md section i11). The layout effect runs
// after the DOM update but before the paint, so the browser cannot paint the
// chat window until the loop finishes; a timing line shows the measured delay.
import { useLayoutEffect, useRef, useState } from '@lab/react';

// Big enough to be visible in a browser, small enough that the test suite stays
// fast. The result is shown, so the loop cannot be optimised away.
const WORK_ITERATIONS = 4_000_000;

function heavyCalculation(): number {
  let checksum = 0;
  for (let index = 0; index < WORK_ITERATIONS; index += 1) {
    checksum = (checksum + index * 7) % 997;
  }
  return checksum;
}

export function HeavyLayoutEffect() {
  const [attempt, setAttempt] = useState(0);
  const [blockedMs, setBlockedMs] = useState(0);
  const [checksum, setChecksum] = useState(0);
  const messageRef = useRef<HTMLLIElement>(null);

  useLayoutEffect(() => {
    const started = performance.now();
    const result = heavyCalculation();
    setBlockedMs(performance.now() - started);
    setChecksum(result);
  }, [attempt]);

  return (
    <div>
      <h3>A heavy layout effect blocks the paint</h3>
      <p>
        The layout effect below measures the message and then does a large
        calculation. React must finish every layout effect before it lets the
        browser paint, so the chat window appears only after the loop has
        finished. Guard heavy work out of layout effects, or keep it small.
      </p>
      <div
        className="chat-window"
        style={{
          position: 'relative',
          height: '150px',
          overflow: 'hidden',
          border: '1px solid #888',
          padding: '8px',
        }}
      >
        <h4 style={{ margin: '0 0 6px' }}>Room: the north wall</h4>
        <ol style={{ margin: 0, paddingLeft: '1.25rem' }}>
          <li ref={messageRef} style={{ listStyle: 'none', marginLeft: '-1.25rem' }}>
            <span>Mira: yes, at noon.</span>
          </li>
        </ol>
      </div>
      <p>The layout effect blocked the paint for {blockedMs.toFixed(1)} ms.</p>
      <p>Work checksum: {checksum}</p>
      <button type="button" onClick={() => setAttempt((value) => value + 1)}>
        Measure again with the heavy loop
      </button>
    </div>
  );
}
