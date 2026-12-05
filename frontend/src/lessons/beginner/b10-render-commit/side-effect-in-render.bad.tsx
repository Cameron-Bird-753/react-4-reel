// Lesson b10, Bad variant: the render writes to a module-level "Sent events"
// log. Every render adds a "page viewed" line, so typing a name adds a line
// per keystroke (two per render with StrictMode on), and the list holds far
// more lines than the user clicked Send. The log lives at module level because
// it must survive a render React never commits; it is reset when the demo
// mounts, and it stops after a fixed count so the page can never grow without
// end (docs/architecture/lessons-m6-spec.md section b10 and section 0;
// docs/architecture/lesson-spec.md sections 5 and 11).
import { useState } from '@lab/react';

type SentEvent = { id: number; label: string };

let sentEvents: SentEvent[] = [];
let nextEventId = 0;
// The guard of section 0: stop growing after a fixed count and say so.
const MAX_EVENTS = 40;

function resetLog() {
  sentEvents = [];
  nextEventId = 0;
}

export function SideEffectInRender() {
  // Reset the module-level log when this demo mounts; the instance keeps it
  // empty until the render below writes to it.
  useState(() => {
    resetLog();
    return true;
  });

  const [name, setName] = useState('');
  const [sends, setSends] = useState(0);

  // The bug: writing to the log while rendering. Rendering must not send
  // anything; this line runs on every render, including the ones React never
  // commits.
  if (sentEvents.length < MAX_EVENTS) {
    nextEventId += 1;
    sentEvents = [
      ...sentEvents,
      { id: nextEventId, label: `page viewed (name: ${name === '' ? 'empty' : name})` },
    ];
  }

  function handleSend() {
    // The click handler is allowed to do work; this is the one real send.
    if (sentEvents.length < MAX_EVENTS) {
      nextEventId += 1;
      sentEvents = [
        ...sentEvents,
        { id: nextEventId, label: `sent to ${name.trim() === '' ? 'the desk' : name.trim()}` },
      ];
    }
    // Re-render so the click's line can appear; that render logs another
    // "page viewed" line of its own.
    setSends((current) => current + 1);
  }

  return (
    <div>
      <h3>Side effect in render</h3>
      <p>{`Send clicks: ${sends}`}</p>
      <p>{`Sent events: ${sentEvents.length}`}</p>
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.currentTarget.value)} />
      </label>
      <button type="button" onClick={handleSend}>
        Send
      </button>
      {sentEvents.length >= MAX_EVENTS && <p>{`Stopped after ${MAX_EVENTS} events.`}</p>}
      <section>
        <h4>Sent events</h4>
        <ul aria-label="Sent events">
          {sentEvents.map((event) => (
            <li key={event.id}>{event.label}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
