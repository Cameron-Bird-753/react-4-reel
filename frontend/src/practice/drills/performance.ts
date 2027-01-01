// Performance drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';
import optimiseDrills from './performance-optimise';

const drills: Drill[] = [
  {
    id: 'performance-memo-inline-callback',
    entryId: 'memo-does-not-help',
    snippet: `const Row = memo(function Row({ item, onSelect }: RowProps) {
  return <li onClick={() => onSelect(item.id)}>{item.label}</li>;
});

function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <Row key={item.id} item={item} onSelect={(id) => select(id)} />
      ))}
    </ul>
  );
}`,
    question: 'Why does `memo` on Row not stop the re-renders when List renders again?',
    choices: [
      'memo only works on class components.',
      'Keys force every row to remount.',
      'item is an object, so memo cannot compare it.',
      'The inline onSelect function is new on every render, so Row receives changed props; stabilize it with useCallback.',
    ],
    answer: 3,
    why: 'memo compares props with Object.is; a new inline callback counts as a change, so the row re-renders. Pass a stable callback (useCallback) or move the handler out, and keep item references stable as well.',
  },
  {
    id: 'performance-huge-list',
    entryId: 'huge-list-slow',
    snippet: `function ProductList({ products, query }: { products: Product[]; query: string }) {
  const visible = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <ul>
      {visible.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}`,
    question: 'With 10,000 products, typing one letter feels slow. What is the main cause?',
    choices: [
      'Every keystroke re-renders all 10,000 rows; virtualize or paginate the list.',
      'Array.filter is too slow to run once.',
      'The list has no keys.',
      'The input must be uncontrolled.',
    ],
    answer: 0,
    why: 'The filter itself is cheap compared with rendering and updating thousands of DOM rows on each keystroke. Render only the visible window (virtualize) or few enough rows, and keep the filter result memoized for the current query.',
  },
  ...optimiseDrills,
];

export default drills;
