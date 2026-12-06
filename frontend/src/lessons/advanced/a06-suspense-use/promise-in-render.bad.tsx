// Lesson a06, Bad variant "promise in render": a new promise is created on
// every render and passed to `use` (docs/architecture/lessons-m15-spec.md
// section 0 and section a06; docs/architecture/lesson-spec.md sections 2, 5
// and 6). The component suspends on the new promise, React retries after it
// resolves, the retry creates another promise, and the request runs again.
// A module-level guard stops the loop after a fixed number of requests,
// because a ref would be lost while the component never commits; the guard is
// reset when the demo mounts (section 0 "Guards"). Typed TypeScript, no `any`.
import { Suspense, use, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import type { Widget } from './widget-data';

const MAX_REQUESTS = 10;
// Short on purpose: the learner sees the loop without waiting a full network
// delay on every retry, and tests stay quick without fake timers.
const REQUEST_DELAY_MS = 15;

const FIXTURE: Widget = {
  id: 'revenue',
  title: 'Revenue',
  value: 42,
  note: 'index points, up 8% this week',
};

// Module level, because the component never commits while it suspends, so a
// ref or state inside it would be thrown away on every attempt.
let requests = 0;
let stopped = false;
const STOPPED_PROMISE: Promise<Widget> = Promise.resolve({
  ...FIXTURE,
  title: 'Stopped',
  note: 'the guard stopped the loop',
});

function resetGuard() {
  requests = 0;
  stopped = false;
}

// The bug: every call returns a fresh promise, so every retry starts the
// request again. Once the guard is spent, a stable resolved promise lets the
// component commit and show what happened.
function nextPromise(): Promise<Widget> {
  if (stopped) {
    return STOPPED_PROMISE;
  }
  if (requests >= MAX_REQUESTS) {
    stopped = true;
    return STOPPED_PROMISE;
  }
  requests += 1;
  return fakeApi(
    '/widgets/revenue',
    { delayMs: REQUEST_DELAY_MS, failRate: 0 },
    { '/widgets/revenue': FIXTURE },
  );
}

function UnstableWidget() {
  const widget = use(nextPromise());

  if (stopped) {
    return (
      <div>
        <p>{`Stopped after ${MAX_REQUESTS} requests: each retry created a new promise and started the request again, so the widget never got a stable result to show.`}</p>
        <p>{`Requests started: ${requests}`}</p>
      </div>
    );
  }

  return <p>{`${widget.title}: ${widget.value} (${widget.note})`}</p>;
}

export function PromiseInRender() {
  // A new demo session starts the guard from zero (section 0 "Guards").
  useState(() => {
    resetGuard();
    return 0;
  });

  return (
    <div>
      <h3>Ops Dashboard: a new promise on every render</h3>
      <p>
        Watch the loading line. The component suspends on a promise that was
        created in this render, React retries when it resolves, and the retry
        creates another promise and sends the request again. The counter climbs
        until the module-level guard stops the loop.
      </p>

      <Suspense fallback={<p>Loading the revenue widget...</p>}>
        <UnstableWidget />
      </Suspense>

      <p>
        Why: <code>use</code> needs a stable promise. A promise created inside
        the component is new on every render, so the retry suspends on a
        different piece of work and starts it from the beginning. Read the
        promise from a cache (or create it outside render) and the retry reads
        the same promise.
      </p>
    </div>
  );
}
