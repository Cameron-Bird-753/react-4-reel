// Lesson i05, Bad variant 1: the checkout status is three independent boolean
// flags. The retry path turns loading back on without clearing the error flag,
// so "Loading…" and the error text are on screen at the same time
// (docs/architecture/lessons-m13-spec.md section i05).
import { useEffect, useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

type Order = { orderId: string };

const CHECKOUT_FIXTURES: Record<string, Order> = {
  '/checkout': { orderId: 'order-1042' },
};

const ERROR_TEXT = 'Error: the shop could not confirm the order.';

export function BooleanSoup() {
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  function placeOrder(failRate: number) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setIsLoading(true);
    fakeApi(
      '/checkout',
      { delayMs: 200, failRate, signal: controller.signal },
      CHECKOUT_FIXTURES,
    )
      .then(() => {
        if (controller.signal.aborted) {
          return;
        }
        setIsLoading(false);
        // bad: the error flag is never cleared here either.
        setIsDone(true);
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return;
        }
        setIsLoading(false);
        setIsError(true);
      });
  }

  return (
    <div>
      <h3>Checkout with three flags</h3>
      {isLoading && <p role="status">Loading…</p>}
      {isError && <p role="status">{ERROR_TEXT}</p>}
      {isDone && <p role="status">Order placed: order-1042</p>}
      <button
        type="button"
        disabled={isLoading}
        onClick={() => placeOrder(isError ? 0 : 1)}
      >
        {isError ? 'Try again' : 'Place order'}
      </button>
      <p>
        Place an order: it fails and the error text appears. Press &quot;Try
        again&quot;: the loading flag turns on, but the error flag is still true, so
        both lines are on screen at once.
      </p>
    </div>
  );
}
