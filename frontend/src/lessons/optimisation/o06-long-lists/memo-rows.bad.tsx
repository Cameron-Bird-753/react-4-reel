// Lesson o06, Bad variant "memo on each row": memo skips rows on later
// renders, but the first show still makes them all
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { memo, useRef, useState } from '@lab/react';
import { ROWS, ROW_HEIGHT, SCREEN_HEIGHT } from './rows';
import type { LogRow } from './rows';

const Row = memo(function Row({ row }: { row: LogRow }) {
  const renders = useRef(0);
  renders.current += 1;

  return <li style={{ height: ROW_HEIGHT }}>{`${row.text} (rendered ${renders.current}x)`}</li>;
});

export function MemoRows() {
  const [note, setNote] = useState('');
  const [shows, setShows] = useState(1);

  return (
    <div>
      <h3>Ops Dashboard: memo on every row</h3>
      <p>
        Type a note: every row stays at 1x, so memo works. Now look at how many
        rows are in the page, and press Show again.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>{`Rows in the page: ${ROWS.length}`}</p>
      <p>
        <button type="button" onClick={() => setShows(shows + 1)}>
          Show again
        </button>{' '}
        {`First renders of a row so far: ${shows * ROWS.length}`}
      </p>
      <div tabIndex={0} role="region" aria-label="Event log" style={{ height: SCREEN_HEIGHT, overflowY: 'auto' }}>
        <ul key={shows} style={{ margin: 0 }}>
          {/* bad: memo can skip a second render, never the first one. */}
          {ROWS.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </ul>
      </div>
    </div>
  );
}
