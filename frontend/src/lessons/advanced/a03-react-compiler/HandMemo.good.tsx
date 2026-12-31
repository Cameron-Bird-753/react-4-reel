// Lesson a03, Good variant: the Ops Dashboard grid from a02, still memoised by
// hand, beside a static panel that shows the same component the way React
// Compiler would cache it (docs/architecture/lessons-m15-spec.md section a03;
// docs/architecture/lesson-spec.md sections 2 and 5). The compiler is not
// installed in this app: the panel is text, and the quiet rows come from memo,
// useCallback and useMemo, exactly as in a02. Typed TypeScript: typed props,
// no `any`.
import { memo, useCallback, useMemo, useRef, useState } from '@lab/react';

type Row = {
  id: string;
  name: string;
  value: number;
  unit: string;
};

const ROWS: Row[] = [
  { id: 'requests', name: 'Requests', value: 128, unit: 'per minute' },
  { id: 'queue', name: 'Queue', value: 42, unit: 'jobs' },
  { id: 'faults', name: 'Faults', value: 4, unit: 'per hour' },
  { id: 'cache', name: 'Cache', value: 91, unit: '% hit rate' },
  { id: 'latency', name: 'Latency', value: 180, unit: 'ms' },
  { id: 'workers', name: 'Workers', value: 6, unit: 'online' },
  { id: 'alerts', name: 'Alerts', value: 2, unit: 'open' },
  { id: 'throughput', name: 'Throughput', value: 64, unit: 'events/s' },
];

type GridRowProps = {
  row: Row;
  selected: boolean;
  onSelect: (id: string) => void;
};

// memo compares the props of the previous render with the new ones. `row` is
// one of the module-level objects, `selected` is a boolean and `onSelect` is
// stable thanks to useCallback, so the row is skipped while the filter types.
const GridRow = memo(function GridRow({ row, selected, onSelect }: GridRowProps) {
  // A diagnostic: the count is shown on screen so the learner can see that a
  // keystroke does not reach this row.
  const renders = useRef(0);
  renders.current += 1;

  return (
    <li>
      <h4>{row.name}</h4>
      <p>{`${row.value} ${row.unit}`}</p>
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelect(row.id)}
      >
        {selected ? `Clear ${row.name}` : `Select ${row.name}`}
      </button>
      <p>{`${row.name} renders: ${renders.current}`}</p>
    </li>
  );
});

// The compiler-side picture, written as text. It is not generated code and it
// is not run: the app has no compiler installed. The slots stand for the
// compiler's cache, one per value it can remember between renders.
const COMPILER_PICTURE = [
  '// What the compiler would do to the grid on the left. This is a sketch:',
  '// the compiler is not installed in this app, so nothing here runs.',
  '//',
  '// It remembers values and pieces of JSX together with the inputs each',
  '// one reads:',
  '//   the filtered list  -> cached while the filter text is the same',
  '//   the select handler -> one function; it only uses a state setter',
  '//   the list of rows   -> one cache for the whole .map(), kept while',
  '//                         the list and the selected row are the same',
  '//',
  '// It does not cache each pass of a .map() loop on its own, so when the',
  '// list changes, every row element is new. Leaving single rows alone',
  '// still needs memo on the row, as in the real code here.',
  '//',
  'function FilteredGrid() {',
  '  const visible = cache(filterRows(filter));    // per filter text',
  '  const onSelect = cache(select);               // same function',
  '  const rows = cache(visible.map(renderRow));   // the whole list',
  '  return <ul>{rows}</ul>;',
  '}',
].join('\n');

export function HandMemoGrid() {
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // A diagnostic for the grid itself: typing is supposed to reach this, but
  // not the memoised rows below.
  const renders = useRef(0);
  renders.current += 1;

  // One stable function for the lifetime of the grid. A new function on every
  // render would defeat memo on every row.
  const onSelect = useCallback((id: string) => {
    setSelectedId((current) => (current === id ? null : id));
  }, []);

  // The filter is the only input of the calculation, so the array is
  // recomputed only when the filter text changes.
  const visibleRows = useMemo(
    () =>
      ROWS.filter((row) =>
        row.name.toLowerCase().includes(filter.trim().toLowerCase()),
      ),
    [filter],
  );

  return (
    <div>
      <h3>Ops Dashboard: a grid memoised by hand</h3>
      <p>
        Type in the filter: the grid re-renders, but a row that stays on screen
        keeps its render count because its props do not change. The grid does
        the filtering once with useMemo and the select handler keeps the same
        identity with useCallback.
      </p>
      <p>{`Grid renders: ${renders.current}`}</p>
      <label>
        Filter widgets
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.currentTarget.value)}
        />
      </label>
      <p>{`Showing ${visibleRows.length} of ${ROWS.length} widgets.`}</p>
      <ul aria-label="Widget grid">
        {visibleRows.map((row) => (
          <GridRow
            key={row.id}
            row={row}
            selected={row.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </ul>
      <aside aria-label="What the compiler would do">
        <h4>What the compiler would do</h4>
        <p>
          The compiler caches calculations and pieces of JSX by the values they
          read, and redoes only those whose inputs changed. It keeps one cache
          for the whole list of rows, not one per row, so the hand-written memo
          is still what leaves a single row alone. The two render counters are
          there only so you can watch: writing a ref during render breaks the
          rules, so with them in place the compiler would skip both components.
        </p>
        <pre>{COMPILER_PICTURE}</pre>
      </aside>
    </div>
  );
}
