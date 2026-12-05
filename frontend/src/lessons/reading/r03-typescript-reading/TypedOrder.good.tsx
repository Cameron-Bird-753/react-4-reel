// Lesson r03, Good variant: an order panel a reader can follow through its
// types (docs/architecture/lessons-m8-spec.md section r03). A status union,
// typed props, a ChangeEvent<HTMLInputElement> handler and a generic List<T>
// each say what the code expects; the "Read the types" panel names every one in
// a line. The order arrives without a customer, and the optional customer is
// handled with a message instead of being asserted. Typed TypeScript: typed
// props, no `any`, no assertion.
import { useState } from '@lab/react';
import type { ChangeEvent, ReactNode } from 'react';
import { ORDER, TYPE_NOTES } from './fixtures';
import type { Order } from './fixtures';

type Status = 'idle' | 'loading' | 'error' | 'done';

type OrderPanelProps = {
  order: Order;
  status: Status;
  customer: string;
  onCustomerChange: (name: string) => void;
};

type ListProps<T> = {
  items: readonly T[];
  getKey: (item: T) => string;
  render: (item: T) => ReactNode;
};

function List<T>({ items, getKey, render }: ListProps<T>) {
  return (
    <ul aria-label="Order lines">
      {items.map((item) => (
        <li key={getKey(item)}>{render(item)}</li>
      ))}
    </ul>
  );
}

function OrderPanel({ order, status, customer, onCustomerChange }: OrderPanelProps) {
  function handleCustomer(event: ChangeEvent<HTMLInputElement>) {
    onCustomerChange(event.target.value);
  }

  return (
    <section aria-label="Order">
      <h3>{`Order ${order.id}`}</h3>
      <List
        items={[order]}
        getKey={(item) => item.id}
        render={(item) => <span>{`${item.product} x ${item.quantity}`}</span>}
      />
      <p>
        <label>
          Customer name{' '}
          <input value={customer} onChange={handleCustomer} placeholder="Not given yet" />
        </label>
      </p>
      <p>{customer.trim() === '' ? 'No customer name yet' : `Customer: ${customer}`}</p>
      <p>{`Status: ${status}`}</p>
    </section>
  );
}

export function TypedOrder() {
  const [customer, setCustomer] = useState(ORDER.customer ?? '');
  const status: Status = customer.trim() === '' ? 'idle' : 'done';

  return (
    <div>
      <h2>Typed order</h2>
      <p>
        Read the order through its types: the status union, the typed props, the input event
        type and the generic list. The types say what the code expects before it runs.
      </p>

      <OrderPanel
        order={ORDER}
        status={status}
        customer={customer}
        onCustomerChange={setCustomer}
      />

      <section aria-label="Read the types">
        <h3>Read the types</h3>
        <dl>
          {TYPE_NOTES.map((note) => (
            <div key={note.title}>
              <dt>
                <code>{note.syntax}</code>
              </dt>
              <dd>
                <strong>{`${note.title}: `}</strong>
                {note.oneLine}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
