// Lesson o06, Bad variant "every row": every row of the log is made on
// every render
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useRef, useState } from '@lab/react';
import { ROWS, ROW_HEIGHT, SCREEN_HEIGHT } from './rows';

export function EveryRow() {
  const [note, setNote] = useState('');
  // A diagnostic: rows described in all renders so far.
  const rowsMade = useRef(0);
  rowsMade.current += ROWS.length;

  return (
    <div>
      <h3>Ops Dashboard: every row, every time</h3>
      <p>
        Type a note and watch how many rows React had to go through so far.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>{`Rows in the page: ${ROWS.length}`}</p>
      <p>{`Rows made so far: ${rowsMade.current}`}</p>
      <div tabIndex={0} role="region" aria-label="Event log" style={{ height: SCREEN_HEIGHT, overflowY: 'auto' }}>
        <ul style={{ margin: 0 }}>
          {/* bad: nobody can see more than a few of these at a time. */}
          {ROWS.map((row) => (
            <li key={row.id} style={{ height: ROW_HEIGHT }}>
              {row.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
