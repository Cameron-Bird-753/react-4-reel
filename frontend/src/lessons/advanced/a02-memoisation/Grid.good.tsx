// Lesson a02, Good variant: the Ops Dashboard big grid where the rows are
// wrapped in memo and receive stable props (docs/architecture/
// lessons-m15-spec.md section a02; docs/architecture/lesson-spec.md sections 2
// and 5). The filter lives in the grid, the filtered array is memoised, and
// the select handler is kept with useCallback, so typing in the filter
// re-renders the grid and the header but not the rows that stay on screen.
// Typed TypeScript: typed props, no `any`.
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

export function FilteredGrid() {
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // A diagnostic for the grid itself: typing is supposed to reach this, but
  // not the memoised rows below.
  const renders = useRef(0);
  renders.current += 1;

  // One stable function for the lifetime of the grid. A new function on every
  // render would defeat memo on every row, as the Bad variant shows.
  const onSelect = useCallback((id: string) => {
    setSelectedId((current) => (current === id ? null : id));
  }, []);

  // The filter is the only input of the calculation, so a memoised array is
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
      <h3>Ops Dashboard: a grid that keeps its rows quiet</h3>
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
    </div>
  );
}
