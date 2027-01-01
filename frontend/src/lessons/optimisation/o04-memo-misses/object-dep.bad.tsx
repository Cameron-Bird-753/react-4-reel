// Lesson o04, Bad variant "never a hit": an object made during the
// render is in the dependency list
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useMemo, useRef, useState } from '@lab/react';

type Order = 'name' | 'value';
type Widget = { name: string; value: number };

const WIDGETS: Widget[] = [
  { name: 'Requests', value: 128 },
  { name: 'Queue', value: 42 },
  { name: 'Faults', value: 4 },
  { name: 'Cache', value: 91 },
];

function sortWidgets(order: Order): Widget[] {
  return [...WIDGETS].sort((a, b) => (order === 'name' ? a.name.localeCompare(b.name) : b.value - a.value));
}

export function NeverAHit() {
  const [order, setOrder] = useState<Order>('name');
  const [note, setNote] = useState('');
  // A diagnostic: how often the calculation really ran.
  const calculations = useRef(0);

  // bad: options is a new object on every render, so the dependency is never the
  // same as before and the calculation runs every time.
  const options = { order };
  const sorted = useMemo(() => {
    calculations.current += 1;
    return sortWidgets(options.order);
  }, [options]);

  return (
    <div>
      <h3>Ops Dashboard: a memo that never hits</h3>
      <p>
        Type a note and watch the number of calculations. The order of the list
        does not change.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <p>
        <button type="button" onClick={() => setOrder(order === 'name' ? 'value' : 'name')}>
          {order === 'name' ? 'Sort by value' : 'Sort by name'}
        </button>
      </p>
      <p>{`Calculations: ${calculations.current}`}</p>
      <ol aria-label="Sorted widgets">
        {sorted.map((widget) => (
          <li key={widget.name}>{`${widget.name}: ${widget.value}`}</li>
        ))}
      </ol>
    </div>
  );
}
