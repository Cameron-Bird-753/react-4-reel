// Demo fixture for the DOM panel tests (engine-spec section 9): adding and
// removing a list item is a childList mutation, so the panel logs "added" and
// "removed" with the item text.
import { useState } from '@lab/react';

export function ListDemo() {
  const [items, setItems] = useState<string[]>([]);
  const [next, setNext] = useState(1);

  function addItem() {
    const label = `Tick ${next}`;
    setItems((current) => [...current, label]);
    setNext((value) => value + 1);
  }

  function removeLast() {
    setItems((current) => current.slice(0, -1));
  }

  return (
    <div>
      <button type="button" onClick={addItem}>
        Add item
      </button>
      <button type="button" onClick={removeLast}>
        Remove last
      </button>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
