// Lesson b15, Bad variant: key={Math.random()} gives every row a new identity
// on every render. Typing in the filter or in a note re-renders the list, and
// React throws the old rows away and builds new ones. A note input that had
// focus is removed, so the learner loses focus after one character
// (docs/architecture/lessons-m7-spec.md section b15; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Product = {
  id: string;
  name: string;
  price: number;
};

const STARTING_PRODUCTS: Product[] = [
  { id: 'dawn-watch', name: 'Dawn Watch', price: 48 },
  { id: 'trail-mug', name: 'Trail Mug', price: 18 },
  { id: 'tea-tin', name: 'Tea Tin', price: 12 },
];

export function RandomKeys() {
  const [filter, setFilter] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const visible = STARTING_PRODUCTS.filter((product) =>
    product.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  function changeNote(id: string, value: string) {
    setNotes((current) => ({ ...current, [id]: value }));
  }

  return (
    <div>
      <h3>New keys on every render</h3>
      <label>
        Filter products
        <input
          value={filter}
          onChange={(event) => setFilter(event.currentTarget.value)}
        />
      </label>
      <ul>
        {visible.map((product) => (
          <li key={Math.random()}>
            <h4>{product.name}</h4>
            <p>{`${product.price} credits`}</p>
            <label>
              {`Note for ${product.name}`}
              <input
                value={notes[product.id] ?? ''}
                onChange={(event) =>
                  changeNote(product.id, event.currentTarget.value)
                }
              />
            </label>
          </li>
        ))}
      </ul>
      <p>
        Every render makes a new key for every row, so React rebuilds the rows
        and a note input you were typing in loses focus.
      </p>
    </div>
  );
}
