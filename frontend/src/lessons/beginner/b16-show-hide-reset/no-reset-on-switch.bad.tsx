// Lesson b16, Bad variant: the form keeps its state when the customer
// changes. It stays at the same position, is the same component type and has
// no key, so React treats it as the same instance and keeps the previous
// customer's draft under the new customer's name
// (docs/architecture/lessons-m7-spec.md section b16; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Customer = {
  id: string;
  name: string;
};

const CUSTOMERS: Customer[] = [
  { id: 'customer-a', name: 'Customer A' },
  { id: 'customer-b', name: 'Customer B' },
  { id: 'customer-c', name: 'Customer C' },
];

type NoteFormProps = {
  customer: Customer;
};

function NoteForm({ customer }: NoteFormProps) {
  const [draft, setDraft] = useState('');

  return (
    <div>
      <h4>{`Note for ${customer.name}`}</h4>
      <label>
        Draft note
        <input
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
      </label>
      <p>{draft === '' ? 'The draft is empty.' : `Draft: ${draft}`}</p>
    </div>
  );
}

export function NoResetOnSwitch() {
  const [customerIndex, setCustomerIndex] = useState(0);
  const customer = CUSTOMERS[customerIndex];

  return (
    <div>
      <h3>No key on the form</h3>
      <p>{`Current customer: ${customer.name}`}</p>
      <button
        type="button"
        onClick={() => setCustomerIndex((index) => (index + 1) % CUSTOMERS.length)}
      >
        Switch customer
      </button>
      <NoteForm customer={customer} />
      <p>
        The form has no key, so React keeps the same instance when the customer
        changes and the old draft stays on screen.
      </p>
    </div>
  );
}
