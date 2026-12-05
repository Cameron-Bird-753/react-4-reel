// Lesson b06, Bad variant: the "Add Jam" button looks the product up with the
// misspelled id "jamm". The lookup gives undefined and the next line reads
// its price, so the click throws a TypeError. The demo catches the error inside
// the handler - the page keeps working - and shows the message and the first
// lines of the stack in a box, the way the Console would
// (docs/architecture/lesson-spec.md section 5). Demo files stay plain
// JavaScript inside a .tsx file: only the annotations the strict checker
// requires are present, each marked with a comment.
import { useState } from '@lab/react';

// The same price fixture as the Good variant: an untyped value from JSON, so
// the misspelled id is not reported before the click.
const PRICES = JSON.parse(`{
  "tea": { "name": "Tea", "price": 3 },
  "bread": { "name": "Bread", "price": 4 },
  "jam": { "name": "Jam", "price": 2 }
}`);

// "jamm" is the typo: the fixture only has "jam", so this id finds nothing.
const PRODUCTS = [
  { id: 'tea', label: 'Tea' },
  { id: 'bread', label: 'Bread' },
  { id: 'jamm', label: 'Jam' },
];

const EMPTY_ORDER = [PRICES.tea].slice(0, 0);

const START_LOG = 'Ready: add a product.';

export function TypoCrashesAdd() {
  const [order, setOrder] = useState(EMPTY_ORDER);
  const [log, setLog] = useState([START_LOG]);
  // Empty text means no error yet, so no type annotation is needed here.
  const [crash, setCrash] = useState({ message: '', stack: '' });

  const total = order.reduce((sum, item) => sum + item.price, 0);

  // type needed by the strict checker: the log line is a string
  function addLog(text: string) {
    setLog((lines) => [...lines, text]);
  }

  // type needed by the strict checker: the product id is a string
  function addItem(productId: string) {
    console.log(`[b06 bad] add ${productId}`);
    try {
      const product = PRICES[productId];
      // The read that throws: product is undefined for "jamm".
      const price = product.price;
      setOrder((items) => [...items, product]);
      addLog(`Add ${product.name}: ${price} added to the order`);
    } catch (error) {
      // Keep the page alive and show what the Console would have printed.
      const message = error instanceof Error ? error.message : String(error);
      const stack = error instanceof Error && error.stack ? error.stack : '';
      setCrash({ message, stack: stack.split('\n').slice(0, 4).join('\n') });
      addLog(`Add ${productId}: failed with "${message}"`);
    }
  }

  return (
    <div>
      <h3>Order total</h3>
      <p>
        {PRODUCTS.map((product) => (
          <button key={product.id} type="button" onClick={() => addItem(product.id)}>
            Add {product.label}
          </button>
        ))}
      </p>
      <p>Order: {order.length === 0 ? 'empty' : order.map((item) => item.name).join(', ')}</p>
      <p>Total: {total.toFixed(2)}</p>
      {crash.message !== '' && (
        <div className="console-box" role="alert">
          <h4>What the Console shows</h4>
          <p>{crash.message}</p>
          <pre>{crash.stack}</pre>
        </div>
      )}
      <h4>On-screen log</h4>
      <ol aria-label="On-screen log">
        {log.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
