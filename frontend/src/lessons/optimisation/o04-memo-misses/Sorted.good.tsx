// Lesson o04, Good variant: the only dependency is a string, so the
// kept result is found again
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

export function SortedOnce() {
  const [order, setOrder] = useState<Order>('name');
  const [note, setNote] = useState('');
  // A diagnostic: how often the calculation really ran.
  const calculations = useRef(0);

  // Equal strings are the same value, so a render for the note is a hit.
  const sorted = useMemo(() => {
    calculations.current += 1;
    return sortWidgets(order);
  }, [order]);

  return (
    <div>
      <h3>Ops Dashboard: a memo that hits</h3>
      <p>
        Type a note: the number of calculations stays. Change the order: it goes
        up, because now there is something new to calculate.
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
