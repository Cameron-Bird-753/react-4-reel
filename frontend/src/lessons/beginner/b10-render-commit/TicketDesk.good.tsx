// Lesson b10, Good variant: render calculates, commit writes. The ticket
// number is made once in a useState initializer, the name lives in state, and
// the "Sent events" list is written in the click handler of "Send". Typing a
// name only renders; it sends nothing and does not change the ticket.
// (docs/architecture/lessons-m6-spec.md section b10;
// docs/architecture/lesson-spec.md sections 2 and 5.) Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

// The desk's first ticket number. It changes nothing outside itself, so the
// initializer is pure: StrictMode may run it twice and gets the same ticket.
const lastTicketNumber = 1000;

function nextTicketNumber(): string {
  const next = lastTicketNumber + 1;
  return `T-${next}`;
}

export function TicketDesk() {
  // A useState initializer runs while the component mounts, not on every
  // render: this is the one place the ticket number is made.
  const [ticket] = useState(() => nextTicketNumber());
  const [name, setName] = useState('');
  const [sent, setSent] = useState<string[]>([]);

  function handleSend() {
    const recipient = name.trim() === '' ? 'the desk' : name.trim();
    // Click handlers may do work: this line is the only thing that sends.
    setSent((current) => [...current, `sent to ${recipient}`]);
  }

  return (
    <div>
      <h3>Ticket desk</h3>
      <p>{`Ticket: ${ticket}`}</p>
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.currentTarget.value)} />
      </label>
      <button type="button" onClick={handleSend}>
        Send
      </button>
      <section>
        <h4>Sent events</h4>
        <ul aria-label="Sent events">
          {sent.map((event, index) => (
            <li key={index}>{event}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
