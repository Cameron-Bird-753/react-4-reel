// Lesson b16, Good variant: a customer note form that keeps the typed draft
// when the draft is hidden and resets on purpose when the customer changes.
// "Hide draft" only sets the `hidden` attribute on a wrapper, so the form stays
// mounted and its state survives; "Switch customer" gives the form a new
// key={customer.id}, so React unmounts the old form and mounts a fresh one
// (docs/architecture/lessons-m7-spec.md section b16; docs/architecture/
// lesson-spec.md sections 2 and 5). Typed TypeScript: typed props, no `any`.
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

// A module-level component: the same function on every render, so React keeps
// this instance and its state while the parent re-renders.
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

export function CustomerNote() {
  const [customerIndex, setCustomerIndex] = useState(0);
  const [showDraft, setShowDraft] = useState(true);
  const customer = CUSTOMERS[customerIndex];

  function switchCustomer() {
    setCustomerIndex((index) => (index + 1) % CUSTOMERS.length);
  }

  return (
    <div>
      <h3>Customer note</h3>
      <p>{`Current customer: ${customer.name}`}</p>
      <div>
        <button type="button" onClick={() => setShowDraft((shown) => !shown)}>
          {showDraft ? 'Hide draft' : 'Show draft'}
        </button>
        <button type="button" onClick={switchCustomer}>
          Switch customer
        </button>
      </div>
      <div hidden={!showDraft}>
        <NoteForm key={customer.id} customer={customer} />
      </div>
      <p>
        Hiding the draft covers the form, so the text survives. Switching
        customer changes the key, so the next customer starts with an empty
        note.
      </p>
    </div>
  );
}
