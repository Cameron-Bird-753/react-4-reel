// Lesson i05, Good variant: a checkout whose whole status is one union value,
// changed by a reducer. The render shows exactly one of "ready", "submitting",
// "error" or "done", so two situations cannot appear on screen together
// (docs/architecture/lessons-m13-spec.md section i05).
import { useEffect, useReducer, useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

type State =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'error'; message: string }
  | { status: 'done'; orderId: string };

type Action =
  | { type: 'submitting' }
  | { type: 'succeeded'; orderId: string }
  | { type: 'failed'; message: string }
  | { type: 'reset' };

type Order = { orderId: string };

const CHECKOUT_FIXTURES: Record<string, Order> = {
  '/checkout': { orderId: 'order-1042' },
};

// The default branch is typed `never`: adding a member to State or Action
// without a matching case turns this call into a type error.
function assertNever(value: never): never {
  throw new Error(`Unknown case: ${JSON.stringify(value)}`);
}

// The reducer is pure: it never changes the state it receives and always
// returns a new object for a new situation.
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'submitting':
      return { status: 'submitting' };
    case 'succeeded':
      return { status: 'done', orderId: action.orderId };
    case 'failed':
      return { status: 'error', message: action.message };
    case 'reset':
      return { status: 'idle' };
    default:
      return assertNever(action);
  }
}

function statusText(state: State): string {
  switch (state.status) {
    case 'idle':
      return 'Ready to place your order.';
    case 'submitting':
      return 'Submitting your order…';
    case 'error':
      return `The shop could not confirm the order (${state.message}).`;
    case 'done':
      return `Order placed: ${state.orderId}`;
    default:
      return assertNever(state);
  }
}

export function Checkout() {
  const [state, dispatch] = useReducer(reducer, { status: 'idle' });
  // A fixture control: when it is checked the next submit fails on purpose.
  const [failNext, setFailNext] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  function placeOrder(failRate: number) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    dispatch({ type: 'submitting' });
    fakeApi(
      '/checkout',
      { delayMs: 200, failRate, signal: controller.signal },
      CHECKOUT_FIXTURES,
    )
      .then((order) => {
        // The cleanup may have aborted this request while it was in flight.
        if (controller.signal.aborted) {
          return;
        }
        dispatch({ type: 'succeeded', orderId: order.orderId });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        dispatch({
          type: 'failed',
          message: error instanceof Error ? error.message : 'The request failed.',
        });
      });
  }

  function submit() {
    if (state.status === 'error') {
      placeOrder(0);
      return;
    }
    const failRate = failNext ? 1 : 0;
    setFailNext(false);
    placeOrder(failRate);
  }

  return (
    <div>
      <h3>Checkout</h3>
      {/* One element for the one status value: the screen cannot show two. */}
      <p role="status">{statusText(state)}</p>
      {state.status === 'done' ? (
        <button type="button" onClick={() => dispatch({ type: 'reset' })}>
          Place another order
        </button>
      ) : (
        <button type="button" disabled={state.status === 'submitting'} onClick={submit}>
          {state.status === 'submitting'
            ? 'Submitting…'
            : state.status === 'error'
              ? 'Try again'
              : 'Place order'}
        </button>
      )}
      <label>
        <input
          type="checkbox"
          checked={failNext}
          disabled={state.status === 'submitting'}
          onChange={(event) => setFailNext(event.currentTarget.checked)}
        />
        Fail the next attempt
      </label>
      <p>
        The status is one reducer value of four shapes. Every action returns a new
        object, so the render switches over one value and shows exactly one state.
      </p>
    </div>
  );
}
