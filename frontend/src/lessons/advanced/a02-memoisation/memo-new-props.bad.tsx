// Lesson a02, Bad variant "memo new props": the rows are wrapped in memo, but
// the grid passes a new `style` object and a new inline handler on every
// render. memo compares props with Object.is, so both props count as changed
// and every row re-renders on each keystroke
// (docs/architecture/lessons-m15-spec.md section a02). Typed TypeScript:
// typed props, no `any`.
import { memo, useRef, useState } from '@lab/react';
import type { CSSProperties } from 'react';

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
  style: CSSProperties;
};

// memo can only skip a render when the props are equal to the previous ones.
const GridRow = memo(function GridRow({
  row,
  selected,
  onSelect,
  style,
}: GridRowProps) {
  const renders = useRef(0);
  renders.current += 1;

  return (
    <li style={style}>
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

export function MemoNewProps() {
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const renders = useRef(0);
  renders.current += 1;

  const visibleRows = ROWS.filter((row) =>
    row.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  return (
    <div>
      <h3>Ops Dashboard: memo that receives new props each render</h3>
      <p>
        Type in the filter: every row counts another render on every keystroke,
        even rows whose data did not change. The props are new objects and new
        functions each time, so memo cannot skip anything.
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
            // The bug: both props below are new on every render, so memo sees
            // changed props and re-renders every row.
            style={{
              borderLeft:
                row.id === selectedId ? '4px solid #2f6f4f' : '4px solid transparent',
            }}
            onSelect={() => setSelectedId(row.id)}
          />
        ))}
      </ul>
    </div>
  );
}
