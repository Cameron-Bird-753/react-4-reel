// "How to read this demo" box: docs/architecture/usability-spec.md section 8
// and engine-spec.md section 10. It sits outside the crowded demo column, on
// lesson pages only. Got it stores `demoTourDismissed` in the shared UI
// preferences, so later lessons show just a one-line button; pressing that
// button reopens the box without touching the stored value.

import { useId, useState, useSyncExternalStore } from 'react';
import { getUiPrefs, setUiPrefs, subscribeUiPrefs } from '../app/uiPrefs';

export function DemoTour() {
  const dismissed = useSyncExternalStore(subscribeUiPrefs, getUiPrefs, getUiPrefs)
    .demoTourDismissed;
  // Reopening is per page visit: a new lesson starts from the stored value.
  const [reopened, setReopened] = useState(false);
  const titleId = useId();

  if (dismissed && !reopened) {
    return (
      <button type="button" className="demo-tour-open" onClick={() => setReopened(true)}>
        How to read this demo
      </button>
    );
  }

  return (
    <section className="demo-tour" aria-labelledby={titleId}>
      <h2 id={titleId}>How to read this demo</h2>
      <p>The demo on the right is the code on the left, running for real. Use it, then read the four tabs:</p>
      <ul className="demo-tour-tabs">
        <li>
          <strong>DOM:</strong> the real page elements. Each line says added, changed or removed,
          and the changed elements flash.
        </li>
        <li>
          <strong>Timeline:</strong> every step React takes, in order. The strip on top shows where
          each line sits: Trigger, Render, Commit, Paint, Effects.
        </li>
        <li>
          <strong>Render map:</strong> the demo&apos;s components as boxes. After each click it shows
          which of them rendered, and why. Step back to see earlier moments again.
        </li>
        <li>
          <strong>State &amp; leaks:</strong> hook values now, plus timers, listeners and requests
          still running. Anything left here after Unmount is a leak.
        </li>
      </ul>
      <p>
        Three steps: 1. Read &apos;What you are looking at&apos;. 2. Press Pause timeline, do one
        thing in the demo, then press Next event line by line. 3. Switch to a Bad variant and repeat
        the same steps.
      </p>
      <p className="demo-tour-actions">
        <a href="#/react-cycle">How React updates</a>
        <button
          type="button"
          onClick={() => {
            setUiPrefs({ demoTourDismissed: true });
            setReopened(false);
          }}
        >
          Got it
        </button>
      </p>
    </section>
  );
}
