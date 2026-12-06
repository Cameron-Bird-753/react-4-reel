// Lesson a05, Bad variant "blocking filter": the heavy chart list is built
// synchronously on every keystroke (docs/architecture/lessons-m15-spec.md
// section a05; docs/architecture/lesson-spec.md sections 2 and 5). There is no
// deferred value and no transition, so the input's state update waits for the
// whole chart render before React can commit it. The demo measures the input
// delay from the keystroke to that commit and shows it on screen.
// Typed TypeScript: typed props, no `any`.
import { useLayoutEffect, useRef, useState } from '@lab/react';
import { buildChartRows, now } from './chart-work';

export function BlockingFilter() {
  const [input, setInput] = useState('');
  // The bug: the expensive work is part of every render, including the render
  // caused by the keystroke itself, so the typed character waits for it.
  const rows = buildChartRows(input, 'latency');

  const [lastDelay, setLastDelay] = useState<number | null>(null);
  const typedAt = useRef(0);
  const committedInput = useRef(input);

  useLayoutEffect(() => {
    if (input !== committedInput.current) {
      setLastDelay(Math.max(0, now() - typedAt.current));
      committedInput.current = input;
    }
  }, [input]);

  return (
    <div>
      <h3>Ops Dashboard: the filter that renders the whole chart every keystroke</h3>
      <p>
        Type quickly in the filter. The character appears only after the whole
        chart list has been recomputed, so the box lags behind your fingers and
        the delay meter climbs with every keystroke. The Timeline shows one long
        commit per character, with the input and the chart in the same commit.
      </p>
      <label>
        Filter chart rows
        <input
          type="search"
          value={input}
          onChange={(event) => {
            typedAt.current = now();
            setInput(event.currentTarget.value);
          }}
        />
      </label>
      <p>
        {`Input delay: ${
          lastDelay === null ? 'not measured yet' : `${lastDelay.toFixed(1)} ms`
        }`}
      </p>
      <ul aria-label="Chart rows">
        {rows.map((row) => (
          <li key={row.id}>{`${row.label}: ${row.value}`}</li>
        ))}
      </ul>
      <p>
        Why: setInput marks the whole component dirty, and the component builds
        the chart during the same render. React cannot commit the new input text
        before the render finishes, so the keystroke waits for work it does not
        depend on. A deferred value or a transition moves the chart to a
        background render; the input then commits first.
      </p>
    </div>
  );
}
