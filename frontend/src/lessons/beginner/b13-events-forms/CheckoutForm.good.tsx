// Lesson b13, Good variant: a controlled form. Every input gets its value from
// state and reports each keystroke through onChange, so the input and the state
// can never disagree. The same component is rendered twice ("Order A" and
// "Order B"), and each copy keeps its own values and its own order line
// (docs/architecture/lessons-m7-spec.md section b13; docs/architecture/
// lesson-spec.md sections 2 and 5). Typed TypeScript: typed props, no `any`.
import type { SubmitEvent } from 'react';
import { useState } from '@lab/react';

type OrderFormProps = {
  title: string;
};

function OrderForm({ title }: OrderFormProps) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [order, setOrder] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Stop the browser from doing its own form submission (a page reload).
    event.preventDefault();
    setOrder(`Ordered ${Number(quantity)} x ${name}`);
  }

  return (
    <form onSubmit={handleSubmit} aria-label={title}>
      <h4>{title}</h4>
      <label>
        Name
        <input
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
      </label>
      <label>
        Quantity
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(event) => setQuantity(event.currentTarget.value)}
        />
      </label>
      <button type="submit">Place order</button>
      {order !== '' && <p>{order}</p>}
    </form>
  );
}

export function CheckoutForm() {
  return (
    <div>
      <h3>A form per order</h3>
      <OrderForm title="Order A" />
      <OrderForm title="Order B" />
    </div>
  );
}
