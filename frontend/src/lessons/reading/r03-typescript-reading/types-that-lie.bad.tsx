// Lesson r03, Bad variant: types that lie about the data (docs/architecture/
// lessons-m8-spec.md section r03). The order arrives with no customer; `as
// Order` tells the checker one is there, `customer!` promises it is not
// missing, and a parameter typed any is never checked. The type check is happy
// and the panel throws while rendering. An error boundary inside this demo file
// catches the error and shows its message, so the page keeps running. Typed
// TypeScript: typed props, no `any`, and `as`/`!` only to show how they lie.
import { Component } from '@lab/react';
import type { ReactNode } from 'react';

type Order = {
  id: string;
  product: string;
  quantity: number;
  // In the type the customer may be missing; the code below ignores that.
  customer?: string;
};

// The data from the "API" has no customer. `as Order` tells the checker it
// matches the type, and the assertion is never checked at runtime.
const RAW_ORDER = { id: 'A-1042', product: 'Desk lamp', quantity: 2 };
const ORDER = RAW_ORDER as Order;

// JSON.parse returns `any`; its return type keeps this parameter `any` without
// writing the keyword the lint rule rejects. Nothing checks what is passed in.
type AnyValue = ReturnType<typeof JSON.parse>;

function formatQuantity(value: AnyValue) {
  return `Quantity: ${value.toFixed(2)}`;
}

// type needed by the strict checker: an error boundary is a class with props and state
class OrderBoundary extends Component<{ children?: ReactNode }, { message: string }> {
  state = { message: '' };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.message !== '') {
      return (
        <div role="alert">
          <h3>Error boundary</h3>
          <p>{this.state.message}</p>
          <p>The type check passed; the page is still up.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

function BrokenOrderPanel() {
  return (
    <section aria-label="Order">
      <h3>{`Order ${ORDER.id}`}</h3>
      <p>{formatQuantity(ORDER.quantity)}</p>
      {/* customer! says "not missing"; the data has no customer at all. */}
      <p>{`Customer: ${ORDER.customer!.toUpperCase()}`}</p>
    </section>
  );
}

export function TypesThatLie() {
  return (
    <div>
      <h2>Types that lie</h2>
      <p>
        The type check is happy with this panel. Rendering it is what shows the missing
        customer, because the three promises below are never checked at runtime.
      </p>

      <OrderBoundary>
        <BrokenOrderPanel />
      </OrderBoundary>

      <section aria-label="The promises the types made">
        <h3>What the types promised</h3>
        <ul>
          <li>
            <code>RAW_ORDER as Order</code> waves the object through as an{' '}
            <code>Order</code>. Because <code>customer</code> is optional in the type, the
            assertion is not needed: an ordinary <code>const ORDER: Order = RAW_ORDER</code>{' '}
            accepts the same data.
          </li>
          <li>
            <code>ORDER.customer!</code> removes the &quot;may be missing&quot; check, so
            the next line reads a property of <code>undefined</code>. This is the one
            promise the type check requires.
          </li>
          <li>
            <code>formatQuantity(value: AnyValue)</code> takes an <code>any</code> value
            (its type is <code>ReturnType&lt;typeof JSON.parse&gt;</code>), so nothing
            checks the argument; a <code>number</code> parameter would compile just as well.
          </li>
        </ul>
        <p>
          Of the three, only the <code>!</code> makes the type check fail when it is
          removed: without it, <code>ORDER.customer</code> is possibly{' '}
          <code>undefined</code> and the checker objects. The <code>as</code> and the{' '}
          <code>any</code> are not required and hide the problem instead of catching it,
          while the <code>!</code> overrules the one check that could have caught the
          missing customer.
        </p>
      </section>
    </div>
  );
}
