// Lesson b03, Bad variant: the same shop list, but the label maker is created
// before the price change and its closure captures the old price, so the label
// it prints still shows the old price (docs/architecture/lesson-spec.md
// section 5). The demo files stay plain JavaScript inside a .tsx file: no type
// annotations, interfaces, generics or `as`.
import { useState } from '@lab/react';

// The same small, made-up shop list as the Good variant.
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
    // The label maker is created here, before the raise. Its closure captures
    // the old price, so it keeps printing the price it saw when it was made.
    const { name, price } = mug;
    const makeLabel = () => `${name}: ${price} coins`;
    mug.price = price + 5;
    setPrinted(`label: ${makeLabel()}\nprice now: ${mug.price}`);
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
