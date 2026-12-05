// Lesson b06, Good variant: a small order whose total is the sum of the
// products the learner adds. "Load prices" fetches the price list with fakeApi
// and only the newest request may write it; every click also writes one line
// to the Console and one to the on-screen log, so the learner can compare the
// two (docs/architecture/curriculum.md, beginner track, lab clock;
// docs/architecture/lesson-spec.md sections 2 and 5). Demo files stay plain
// JavaScript inside a .tsx file: only the annotations the strict checker
// requires are present, each marked with a comment.
import { useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

// The made-up shop's price list, in the shape a server would send it.
// JSON.parse returns an untyped value, so plain JavaScript can look up a
// product by id without a teaching-level type annotation.
const PRICES = JSON.parse(`{
  "tea": { "name": "Tea", "price": 3 },
  "bread": { "name": "Bread", "price": 4 },
  "jam": { "name": "Jam", "price": 2 }
}`);

const PRODUCT_IDS = ['tea', 'bread', 'jam'];

// What the simulated request answers: the same list the fixtures hold.
const PRICE_FIXTURE = { '/prices': PRICES };

// An empty order with the same shape as a real line, so the state keeps the
// product fields without a type annotation (the b04 pattern).
const EMPTY_ORDER = [PRICES.tea].slice(0, 0);

const START_LOG = 'Ready: add a product or load the prices.';

export function OrderTotal() {
  const [prices, setPrices] = useState(PRICES);
  const [order, setOrder] = useState(EMPTY_ORDER);
  const [log, setLog] = useState([START_LOG]);
  const [status, setStatus] = useState('prices from the fixture (no request yet)');
  // The id of the newest price request; only its answer may write the list.
  const latestRequest = useRef(0);

  const total = order.reduce((sum, item) => sum + item.price, 0);

  // type needed by the strict checker: the log line is a string
  function addLog(text: string) {
    setLog((lines) => [...lines, text]);
  }

  // type needed by the strict checker: the product id is a string
  function addItem(productId: string) {
    const product = prices[productId];
    // One Console line per click: the browser keeps it after the page changes.
    console.log(`[b06 good] add ${product.name}: ${product.price}`);
    setOrder((items) => [...items, product]);
    addLog(`Add ${product.name}: ${product.price} added to the order`);
  }

  async function loadPrices() {
    const requestId = latestRequest.current + 1;
    latestRequest.current = requestId;
    const startedAt = Math.round(performance.now());
    setStatus('loading...');
    console.log(`[b06 good] load prices #${requestId} sent`);
    addLog(`Load prices #${requestId}: sent`);

    const answer = await fakeApi('/prices', {}, PRICE_FIXTURE);

    // A slower older answer must not overwrite a newer one (b04's rule).
    if (requestId !== latestRequest.current) {
      addLog(`Load prices #${requestId}: arrived, ignored because a newer load is in flight`);
      return;
    }

    const elapsed = Math.round(performance.now() - startedAt);
    setPrices(answer);
    setStatus(`loaded at ${elapsed} ms`);
    console.log(`[b06 good] load prices #${requestId} loaded at ${elapsed} ms`);
    addLog(`Load prices #${requestId}: loaded at ${elapsed} ms`);
  }

  return (
    <div>
      <h3>Order total</h3>
      <p aria-label="Prices status">Prices: {status}</p>
      <p>
        {PRODUCT_IDS.map((productId) => (
          <button key={productId} type="button" onClick={() => addItem(productId)}>
            Add {PRICES[productId].name}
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
