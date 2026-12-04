// Lesson b03, Good variant: the ordinary JavaScript that React code is made of
// (docs/architecture/curriculum.md, beginner track, no lab). The demo shows a
// filtered and mapped list, template strings, destructuring and spread, and a
// label maker that reads the raised price at call time, so the printed label
// follows the raise. b01-b07 demo files stay plain JavaScript inside a .tsx
// file: no type annotations, interfaces, generics or `as` (owner decision:
// TypeScript starts at b08).
import { useState } from '@lab/react';

// One small, made-up shop list. The names are generic product words.
const ITEMS = [
  { id: 'lamp', name: 'Camp lamp', price: 24, inStock: true },
  { id: 'mug', name: 'River mug', price: 12, inStock: false },
  { id: 'map', name: 'Trail map', price: 9, inStock: true },
  { id: 'rope', name: 'Climbing rope', price: 31, inStock: true },
];

const START_LABELS = 'Click "Show labels" to build the label lines.';
const START_PRINT = 'Click "Raise price, then print" to print a label.';

export function PriceTags() {
  const [labelText, setLabelText] = useState(START_LABELS);
  const [printed, setPrinted] = useState(START_PRINT);

  function showLabels() {
    // Destructure each item for the fields this line needs, keep the in-stock
    // ones, and turn every item into one line of text.
    const lines = ITEMS.filter(({ inStock }) => inStock).map(
      ({ name, price }) => `${name}: ${price} coins`,
    );
    setLabelText(lines.join('\n'));
  }

  function raisePriceThenPrint() {
    const mug = { name: 'River mug', price: 12 };
    // Spread makes a new item with the old fields and the raised price.
    const raised = { ...mug, price: mug.price + 5 };
    // This label maker is created after the raise, so its closure carries the
    // raised item and reads the current price when it is called.
    const makeLabel = () => `${raised.name}: ${raised.price} coins`;
    setPrinted(`label: ${makeLabel()}\nprice now: ${raised.price}`);
  }

  return (
    <div>
      <h3>Price tags</h3>
      <button type="button" onClick={showLabels}>
        Show labels
      </button>
      <button type="button" onClick={raisePriceThenPrint}>
        Raise price, then print
      </button>
      <pre>{labelText}</pre>
      <pre>{printed}</pre>
    </div>
  );
}
