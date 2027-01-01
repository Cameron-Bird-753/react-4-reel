// Lesson a04, Good variant: the Ops Dashboard feed where one action changes
// three pieces of state (docs/architecture/lessons-m15-spec.md section a04;
// docs/architecture/lesson-spec.md sections 2 and 5). Clicking a button, or
// running the same three updates in a timeout or a promise, produces one
// render because React batches the updates. The one deliberate flushSync is
// the "add a row and scroll to it" case: the click has to read the new row
// from the DOM, so the update must land before that read.
// Typed TypeScript: typed props, no `any`.
import { useRef, useState } from '@lab/react';
import { flushSync } from 'react-dom';

const STARTING_ROWS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function BatchedUpdates() {
  // Three pieces of state, changed together by one action below.
  const [clicks, setClicks] = useState(0);
  const [updates, setUpdates] = useState(0);
  const [lastSource, setLastSource] = useState('none yet');

  // A diagnostic shown on screen: the count climbs once per render, whatever
  // caused it. StrictMode runs each render twice in development.
  const renders = useRef(0);
  renders.current += 1;

  // The list used by the flushSync case at the bottom of the demo.
  const [rows, setRows] = useState<number[]>(STARTING_ROWS);
  const [scrollNote, setScrollNote] = useState('not scrolled yet');
  const listRef = useRef<HTMLUListElement>(null);

  // One click, three updates. React collects them into a single render.
  function runFromClick() {
    setClicks((value) => value + 1);
    setUpdates((value) => value + 1);
    setLastSource('click handler');
  }

  // The same three updates after a timer. Since React 18 they are batched
  // automatically, outside React's event handlers too.
  function runFromTimeout() {
    window.setTimeout(() => {
      setClicks((value) => value + 1);
      setUpdates((value) => value + 1);
      setLastSource('timeout');
    }, 0);
  }

  // And the same after a promise. React 18 and 19 batch these as well.
  function runFromPromise() {
    Promise.resolve().then(() => {
      setClicks((value) => value + 1);
      setUpdates((value) => value + 1);
      setLastSource('promise');
    });
  }

  // The one place this lesson uses flushSync: the new row must exist in the
  // DOM before the click can read its row number and scroll to it.
  function addRowWithFlush() {
    const newest = rows.length + 1;
    flushSync(() => {
      setRows((current) => [...current, newest]);
    });

    const last = listRef.current?.lastElementChild;
    const shown = last?.getAttribute('data-row') ?? 'none';
    if (last instanceof HTMLElement && typeof last.scrollIntoView === 'function') {
      last.scrollIntoView({ block: 'nearest' });
    }
    setScrollNote(`scrolled to new row ${shown}, newest is ${newest}`);
  }

  return (
    <div>
      <h3>Ops Dashboard: one render per batch</h3>
      <p>
        The first three buttons change clicks, updates and the last source
        together. Watch the render count: each of them raises it once, although
        three pieces of state changed. A timeout and a promise are batched too, because
        automatic batching does not depend on a React event handler. StrictMode
        runs every render twice in development, so turn it off to count exactly
        one render per action; the Timeline marks the extra dev-only render.
      </p>
      <p>{`Renders: ${renders.current}`}</p>
      <p>{`Clicks: ${clicks}`}</p>
      <p>{`Updates applied: ${updates}`}</p>
      <p>{`Last batch from: ${lastSource}`}</p>
      <div>
        <button type="button" onClick={runFromClick}>
          Run three updates in a click
        </button>
        <button type="button" onClick={runFromTimeout}>
          Run three updates in a timeout
        </button>
        <button type="button" onClick={runFromPromise}>
          Run three updates in a promise
        </button>
      </div>

      <h4>Scroll to the row that was just added</h4>
      <p>
        Adding a row and scrolling to it has to read the DOM straight away. That
        is the one case where this demo uses flushSync: without it, the read
        would still see the list from before the update. This click renders
        twice: once inside flushSync and once for the status line.
      </p>
      <button type="button" onClick={addRowWithFlush}>
        Add row and scroll with flushSync
      </button>
      <p role="status">{scrollNote}</p>
      <ul aria-label="Activity rows" ref={listRef}>
        {rows.map((row) => (
          <li key={row} data-row={row}>{`Row ${row}`}</li>
        ))}
      </ul>
    </div>
  );
}
