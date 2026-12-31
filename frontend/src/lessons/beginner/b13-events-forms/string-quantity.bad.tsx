// Lesson b13, Bad variant: the quantity comes back from the input as a string,
// and `quantity + 1` adds the text "1" to the end instead of doing arithmetic.
// A quantity of 2 shows "21", not 3 (docs/architecture/lessons-m7-spec.md section
// b13; docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript:
// typed props, no `any`; the string type is exactly what the input returns.
import { useState } from '@lab/react';

export function StringQuantity() {
  const [quantity, setQuantity] = useState('1');
  const total = quantity + 1;

  return (
    <div>
      <h3>Quantity stays a string</h3>
      <label>
        Quantity
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(event) => setQuantity(event.currentTarget.value)}
        />
      </label>
      <p>{`Total: ${total}`}</p>
      <p>Add one item by typing a quantity: the total glues "1" onto the text.</p>
    </div>
  );
}
