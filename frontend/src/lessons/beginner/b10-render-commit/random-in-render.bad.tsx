// Lesson b10, Bad variant: the ticket number is made with Math.random()
// during render. A render must calculate the same output for the same props
// and state, so every render makes a new number: typing a name changes the
// ticket number even though nothing about the ticket changed
// (docs/architecture/lessons-m6-spec.md section b10;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

// A "ticket number" with no input but the random call itself.
function randomTicketNumber(): string {
  return `T-${Math.random().toString(36).slice(2, 10)}`;
}

export function RandomInRender() {
  const [name, setName] = useState('');
  // The bug: a new random value on every render, so the ticket is never the
  // same twice and does not survive an unrelated keystroke.
  const ticket = randomTicketNumber();

  return (
    <div>
      <h3>Random ticket number</h3>
      <p>{`Ticket: ${ticket}`}</p>
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.currentTarget.value)} />
      </label>
      <p>{`Name on the ticket: ${name === '' ? '(empty)' : name}`}</p>
    </div>
  );
}
