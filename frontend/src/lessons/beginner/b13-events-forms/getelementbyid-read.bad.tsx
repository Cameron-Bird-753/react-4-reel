// Lesson b13, Bad variant: both orders use the same element id and the submit
// handler reads the field with document.getElementById. There are two inputs
// with id "order-name", so the call always returns the first one in the page:
// submitting "Order B" shows the name typed into "Order A"
// (docs/architecture/lessons-m7-spec.md section b13; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import type { SubmitEvent } from 'react';
import { useState } from '@lab/react';

type OrderFormProps = {
  title: string;
};

function OrderForm({ title }: OrderFormProps) {
  const [order, setOrder] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // The id is duplicated below, so this returns Order A's input every time.
    const input = document.getElementById('order-name');
    if (!(input instanceof HTMLInputElement)) {
      return;
    }
    setOrder(`${title}: ${input.value}`);
  }

  return (
    <form onSubmit={handleSubmit} aria-label={title}>
      <h4>{title}</h4>
      <label>
        Name
        <input id="order-name" />
      </label>
      <button type="submit">Place order</button>
      {order !== '' && <p>{order}</p>}
    </form>
  );
}

export function GetElementByIdRead() {
  return (
    <div>
      <h3>Both forms use the same id</h3>
      <OrderForm title="Order A" />
      <OrderForm title="Order B" />
    </div>
  );
}
