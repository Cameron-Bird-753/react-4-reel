// Lesson o06, Good variant: only the rows on the screen, and a few
// around it, are rendered
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useState } from '@lab/react';
import { ROWS, ROW_HEIGHT, SCREEN_HEIGHT } from './rows';

// A few rows above and below, so a quick scroll shows no gap.
const EXTRA = 3;

export function WindowedLog() {
  const [note, setNote] = useState('');
  const [scrollTop, setScrollTop] = useState(0);

  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - EXTRA);
  const last = Math.min(ROWS.length, Math.ceil((scrollTop + SCREEN_HEIGHT) / ROW_HEIGHT) + EXTRA);
  const visible = ROWS.slice(first, last);

  return (
    <div>
      <h3>Ops Dashboard: a window on a long log</h3>
      <p>
        Scroll the log and type a note. However long the log is, only a handful of
        rows is in the page.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>{`Rows in the log: ${ROWS.length}`}</p>
      <p>{`Rows in the page: ${visible.length}`}</p>
      <div
        tabIndex={0}
        role="region"
        aria-label="Event log"
        style={{ height: SCREEN_HEIGHT, overflowY: 'auto' }}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      >
        {/* The padding stands in for the rows that are not there, so the scroll
            bar has the right length. */}
        <ul
          style={{
            margin: 0,
            paddingTop: first * ROW_HEIGHT,
            paddingBottom: (ROWS.length - last) * ROW_HEIGHT,
          }}
        >
          {visible.map((row) => (
            <li key={row.id} aria-setsize={ROWS.length} aria-posinset={row.id} style={{ height: ROW_HEIGHT }}>
              {row.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
