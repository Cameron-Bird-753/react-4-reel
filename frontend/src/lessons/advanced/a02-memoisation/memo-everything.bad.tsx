// Lesson a02, Bad variant "memo everything": useMemo is wrapped around a
// trivial filtered array with the filter left out of the dependency array, so
// the memoised value is the one from the first render and the screen shows a
// stale count and stale rows. Memoisation used without the right dependencies
// turns a performance tool into a correctness bug
// (docs/architecture/lessons-m15-spec.md section a02). Typed TypeScript: typed
// props, no `any`.
import { useMemo, useState } from '@lab/react';

type Row = {
  id: string;
  name: string;
  value: number;
};

const ROWS: Row[] = [
  { id: 'requests', name: 'Requests', value: 128 },
  { id: 'queue', name: 'Queue', value: 42 },
  { id: 'faults', name: 'Faults', value: 4 },
  { id: 'cache', name: 'Cache', value: 91 },
  { id: 'latency', name: 'Latency', value: 180 },
  { id: 'workers', name: 'Workers', value: 6 },
  { id: 'alerts', name: 'Alerts', value: 2 },
  { id: 'throughput', name: 'Throughput', value: 64 },
];

export function MemoEverything() {
  const [filter, setFilter] = useState('');

  // The bug: the calculation reads `filter`, but the dependency array is
  // empty. React keeps the first result forever, so the filtered list and its
  // count never change while the input does.
  const visibleRows = useMemo(
    () =>
      ROWS.filter((row) =>
        row.name.toLowerCase().includes(filter.trim().toLowerCase()),
      ),
    [],
  );

  // A second memoised value with the same wrong dependency array: a label that
  // is supposed to describe the current filter, frozen at the first render.
  const filterLabel = useMemo(
    () => (filter === '' ? 'no filter' : `filter "${filter}"`),
    [],
  );

  return (
    <div>
      <h3>Ops Dashboard: a memoised value that never updates</h3>
      <p>
        Type in the filter: the input shows the new text, but the list and its
        count stay at the first render. The memoised calculation is correct on
        its own, but its dependency array leaves out the filter, so React never
        recomputes it.
      </p>
      <label>
        Filter widgets
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.currentTarget.value)}
        />
      </label>
      <p>{`Showing ${visibleRows.length} of ${ROWS.length} widgets.`}</p>
      <p>{`Current filter: ${filterLabel}.`}</p>
      <ul aria-label="Widget grid">
        {visibleRows.map((row) => (
          <li key={row.id}>
            <h4>{row.name}</h4>
            <p>{`${row.value}`}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
