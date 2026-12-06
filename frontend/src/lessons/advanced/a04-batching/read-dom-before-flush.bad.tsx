// Lesson a04, Bad variant "read the DOM before flush": the click adds a row
// and then immediately scrolls to the last row in the DOM
// (docs/architecture/lessons-m15-spec.md section a04; docs/architecture/
// lesson-spec.md sections 2 and 5). React has not committed the new row yet,
// so the last element in the list is the row from before the click: the demo
// reports "scrolled to row 9, newest is 10". Typed TypeScript: no `any`.
import { useRef, useState } from '@lab/react';

const STARTING_ROWS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function ReadDomBeforeFlush() {
  const [rows, setRows] = useState<number[]>(STARTING_ROWS);
  const [scrollNote, setScrollNote] = useState('not scrolled yet');
  const listRef = useRef<HTMLUListElement>(null);

  function addRowAndScroll() {
    const newest = rows.length + 1;
    setRows([...rows, newest]);

    // The bug: the state update is queued, not committed. The list in the DOM
    // still has the previous rows, so its last element is row 9, not row 10.
    const last = listRef.current?.lastElementChild;
    const shown = last?.getAttribute('data-row') ?? 'none';
    if (last instanceof HTMLElement && typeof last.scrollIntoView === 'function') {
      last.scrollIntoView({ block: 'nearest' });
    }
    setScrollNote(`scrolled to row ${shown}, newest is ${newest}`);
  }

  return (
    <div>
      <h3>Ops Dashboard: scroll to a row that is not in the DOM yet</h3>
      <p>
        Click the button: the list gains a row, but the scroll goes to the row
        that was last before the click. The status line says which row was
        scrolled to and which row was just added, so the mismatch is visible.
      </p>
      <button type="button" onClick={addRowAndScroll}>
        Add row and scroll
      </button>
      <p role="status">{scrollNote}</p>
      <ul aria-label="Activity rows" ref={listRef}>
        {rows.map((row) => (
          <li key={row} data-row={row}>{`Row ${row}`}</li>
        ))}
      </ul>
      <p>
        Why: React batches the update with the rest of the click and commits it
        after the event handler returns. Reading the DOM inside the handler still
        sees the previous render, so the code scrolls to the old last row. The
        fix is to read in an effect after the commit, or to wrap the update in
        flushSync when the click itself must read the new DOM.
      </p>
    </div>
  );
}
