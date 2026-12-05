// Lesson b06, Bad variant: "Load prices" is clicked twice while the slow
// network is on. Both requests are in flight; the first answer that arrives
// sets the list, and the second answer is thrown away because the code acts
// once a list is loaded. So the total uses the first answer that arrives -
// the older request when the answers come back in click order - and the
// on-screen log shows the order (b04's race, met again).
// (docs/architecture/lesson-spec.md section 5). Demo files stay plain
// JavaScript inside a .tsx file: only the annotations the strict checker
// requires are present, each marked with a comment.
import { useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

const PRICES = JSON.parse(`{
  "tea": { "name": "Tea", "price": 3 },
  "bread": { "name": "Bread", "price": 4 },
  "jam": { "name": "Jam", "price": 2 }
}`);

const PRODUCT_IDS = ['tea', 'bread', 'jam'];

const PRICE_FIXTURE = { '/prices': PRICES };

const EMPTY_ORDER = [PRICES.tea].slice(0, 0);

const START_LOG = 'Click "Load prices" twice quickly, or add a product.';

export function StalePriceList() {
  const [prices, setPrices] = useState(PRICES);
  const [order, setOrder] = useState(EMPTY_ORDER);
  const [log, setLog] = useState([START_LOG]);
  const [status, setStatus] = useState('prices from the fixture (no request yet)');
  // Both loads fetch the same fixture on purpose: this demo shows the order
  // the answers arrive in, not a changing price. A real server's second answer
  // could be a newer list, and keeping the first answer would then show stale
  // prices. The lesson text spells that out; the status line and the log show
  // which answer the total kept.
  // The bug's guard: once a list is loaded, later answers are ignored.
  const loaded = useRef(false);
  const nextLoad = useRef(0);

  const total = order.reduce((sum, item) => sum + item.price, 0);

  // type needed by the strict checker: the log line is a string
  function addLog(text: string) {
    setLog((lines) => [...lines, text]);
  }

  // type needed by the strict checker: the product id is a string
  function addItem(productId: string) {
    const product = prices[productId];
    console.log(`[b06 bad] add ${product.name}: ${product.price}`);
    setOrder((items) => [...items, product]);
    addLog(`Add ${product.name}: ${product.price} added to the order`);
  }

  async function loadPrices() {
    const loadId = nextLoad.current + 1;
    nextLoad.current = loadId;
    const startedAt = Math.round(performance.now());
    setStatus(`load #${loadId} in flight...`);
    console.log(`[b06 bad] load prices #${loadId} sent`);
    addLog(`Load prices #${loadId}: sent`);

    const answer = await fakeApi('/prices', {}, PRICE_FIXTURE);

    const elapsed = Math.round(performance.now() - startedAt);
    if (loaded.current) {
      addLog(`Load prices #${loadId}: arrived at ${elapsed} ms, ignored because a list is already loaded`);
      return;
    }

    loaded.current = true;
    setPrices(answer);
    setStatus(`prices from load #${loadId}, loaded at ${elapsed} ms`);
    console.log(`[b06 bad] load prices #${loadId} loaded at ${elapsed} ms`);
    addLog(`Load prices #${loadId}: arrived at ${elapsed} ms, the total now uses this list`);
  }

  return (
    <div>
      <h3>Order total</h3>
      <p aria-label="Prices status">Prices: {status}</p>
      <p>
        {PRODUCT_IDS.map((productId) => (
          <button key={productId} type="button" onClick={() => addItem(productId)}>
            Add {prices[productId].name}
          </button>
        ))}
        <button type="button" onClick={loadPrices}>
          Load prices
        </button>
      </p>
      <p>Order: {order.length === 0 ? 'empty' : order.map((item) => item.name).join(', ')}</p>
      <p>Total: {total.toFixed(2)}</p>
      <h4>On-screen log</h4>
      <ol aria-label="On-screen log">
        {log.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
