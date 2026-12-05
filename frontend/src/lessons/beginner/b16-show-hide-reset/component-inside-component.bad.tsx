// Lesson b16, Bad variant: the NoteInput component is declared inside the
// parent function. Every parent render creates a new function, so React sees a
// different component type at the same position and unmounts the old input,
// with its state and focus, before mounting an empty new one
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

export function ComponentInsideComponent() {
  const [customerIndex, setCustomerIndex] = useState(0);
  const [savedDraft, setSavedDraft] = useState('');
  const customer = CUSTOMERS[customerIndex];

  // The bug: this component is created here, inside the parent, so it is a new
  // component type on every render of the parent.
  function NoteInput() {
    const [draft, setDraft] = useState('');

    return (
      <label>
        Draft note
        <input
          value={draft}
          onChange={(event) => {
            setDraft(event.currentTarget.value);
            setSavedDraft(event.currentTarget.value);
          }}
        />
      </label>
    );
  }

  return (
    <div>
      <h3>Component defined inside the parent</h3>
      <p>{`Current customer: ${customer.name}`}</p>
      <button
        type="button"
        onClick={() => setCustomerIndex((index) => (index + 1) % CUSTOMERS.length)}
      >
        Switch customer
      </button>
      <h4>{`Note for ${customer.name}`}</h4>
      <NoteInput />
      <p>{savedDraft === '' ? 'Nothing saved yet.' : `Saved: ${savedDraft}`}</p>
      <p>
        Each keystroke re-renders the parent, which makes a new NoteInput
        component; the input you were typing in is replaced by an empty one.
      </p>
    </div>
  );
}
