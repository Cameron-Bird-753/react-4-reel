// The code the Sandbox page starts from (docs/architecture/sandbox-spec.md
// section 6). Every starter is self-contained (imports only `react`), uses no
// storage, fetch, alert or timer that never stops, and begins with a one-line
// comment that says what to try.

export type Starter = {
  id: string;
  title: string;
  intro: string;
  code: string;
  lessonId?: string;
};

const COUNTER = `// Try: make each click add 2 instead of 1.
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}
`;

const TIMER_CLEANUP = `// Try: delete the cleanup line in the effect, press Stop and watch the console.
import { useEffect, useState } from 'react';

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) {
      return;
    }
    const id = setInterval(() => {
      setSeconds((value) => {
        console.log('tick', value + 1);
        return value + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div>
      <p>Seconds: {seconds}</p>
      <button type="button" onClick={() => setRunning(!running)}>
        {running ? 'Stop' : 'Start'}
      </button>
    </div>
  );
}
`;

const LIST_KEYS = `// Try: type in a row, press Add to top, watch the text move, then fix the key.
import { useState } from 'react';

export default function App() {
  const [names, setNames] = useState(['Ada', 'Grace', 'Linus']);

  function addToTop() {
    setNames(['New ' + (names.length + 1), ...names]);
  }

  return (
    <div>
      <button type="button" onClick={addToTop}>
        Add to top
      </button>
      <ul>
        {names.map((name, index) => (
          <li key={index}>
            {name} <input aria-label={'Note for ' + name} />
          </li>
        ))}
      </ul>
    </div>
  );
}
`;

const A12_ANALYTICS = `// Try: turn StrictMode on, press Run, and fix it so one page view sends once.
import { useEffect } from 'react';

function sendEvent(event: { name: string }) {
  console.log('send ' + event.name);
}

function Analytics() {
  useEffect(() => {
    sendEvent({ name: 'dashboard-opened' });
  }, []);
  return null;
}

export default function Dashboard() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Analytics />
    </main>
  );
}
`;

const A12_DUPLICATE_ID = `// Try: click the second Name label, then give each field its own id with useId.
export default function App() {
  return (
    <form>
      <Field label="Name" />
      <Field label="Name" />
    </form>
  );
}

function Field({ label }: { label: string }) {
  return (
    <p>
      <label htmlFor="name">{label}</label> <input id="name" />
    </p>
  );
}
`;

export const STARTERS: Starter[] = [
  {
    id: 'counter',
    title: 'Counter: state and events',
    intro: 'A button that counts its clicks with useState. Press Run, click the button, then change the code and run again.',
    code: COUNTER,
  },
  {
    id: 'timer-cleanup',
    title: 'Timer with cleanup',
    intro: 'A clock whose interval is set in an effect and cleared by its cleanup. The console shows a line for each tick.',
    code: TIMER_CLEANUP,
  },
  {
    id: 'list-keys',
    title: 'List keys (bad on purpose)',
    intro:
      'This list uses the index as the key. Type in a row, press Add to top and watch the text move to the wrong row; then fix the key.',
    code: LIST_KEYS,
  },
  {
    id: 'a12-analytics',
    title: 'a12: analytics sent twice',
    intro:
      'Turn StrictMode on and press Run: the console shows two sends for one page view. Fix it so one page view sends once, also in development (hint: keep the ids already sent outside the component and check before sending; this effect starts nothing, so there is nothing to clean up).',
    code: A12_ANALYTICS,
    lessonId: 'a12',
  },
  {
    id: 'a12-duplicate-id',
    title: 'a12: two fields, one id',
    intro:
      'Click the second Name label: the focus jumps to the first field. Fix it with useId so each label focuses its own field.',
    code: A12_DUPLICATE_ID,
    lessonId: 'a12',
  },
];

export function findStarter(id: string | undefined): Starter {
  return STARTERS.find((starter) => starter.id === id) ?? STARTERS[0];
}
