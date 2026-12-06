// Lesson a05, Good variant: the Ops Dashboard heavy chart filter that keeps the
// typing responsive (docs/architecture/lessons-m15-spec.md section a05;
// docs/architecture/lesson-spec.md sections 2 and 5). The input owns the urgent
// state; useDeferredValue lets the heavy list lag behind it (dimmed with an
// "updating..." note), and the tab switch runs in a transition with isPending.
// The delay meter records the time between the keystroke and the commit that
// shows the typed character, so the difference from the Bad demo is visible.
// Typed TypeScript: typed props, no `any`.
import {
  useDeferredValue,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from '@lab/react';
import { CHART_ROWS, buildChartRows, now } from './chart-work';
import type { ChartTab } from './chart-work';

const TABS: { id: ChartTab; label: string }[] = [
  { id: 'latency', label: 'Latency' },
  { id: 'throughput', label: 'Throughput' },
];

export function FilterChart() {
  // The urgent state: what the input shows now.
  const [input, setInput] = useState('');
  // The non-urgent state for the tab, changed inside a transition below.
  const [tab, setTab] = useState<ChartTab>('latency');
  const [isPending, startTransition] = useTransition();

  // useDeferredValue returns the previous filter while the heavy list catches
  // up in the background, so the input is not held up by the chart.
  const deferredInput = useDeferredValue(input);
  const isStale = input !== deferredInput;

  // The expensive work runs only when the deferred filter or the committed tab
  // changes. The urgent render reuses this result.
  const rows = useMemo(
    () => buildChartRows(deferredInput, tab),
    [deferredInput, tab],
  );

  // The delay meter: how long between the keystroke and the commit that shows
  // it. With the chart deferred, the answer stays close to zero.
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
      <h3>Ops Dashboard: filter the heavy chart without blocking typing</h3>
      <p>
        Type in the filter: the box changes at once and the delay meter stays
        near zero, while the chart list dims, says &quot;updating...&quot; and
        catches up a moment later. The chart is computed from the deferred
        value, so the urgent render never waits for it. Switch the tab: the old
        chart stays on screen and the buttons show a pending line until the new
        one is ready.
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
      <p role="status">{isStale ? 'updating...' : 'up to date'}</p>
      <p>
        {`Input delay: ${
          lastDelay === null ? 'not measured yet' : `${lastDelay.toFixed(1)} ms`
        }`}
      </p>

      <div role="group" aria-label="Chart tab">
        {TABS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={tab === option.id}
            onClick={() => {
              startTransition(() => {
                setTab(option.id);
              });
            }}
          >
            {`Show ${option.label}`}
          </button>
        ))}
      </div>
      <p>{isPending ? 'Switching tab...' : `Chart tab: ${tab}`}</p>
      <p>{`Showing ${rows.length} of ${CHART_ROWS} chart rows.`}</p>
      <ul
        aria-label="Chart rows"
        aria-busy={isStale}
        style={{ opacity: isStale ? 0.5 : 1 }}
      >
        {rows.map((row) => (
          <li key={row.id}>{`${row.label}: ${row.value}`}</li>
        ))}
      </ul>
    </div>
  );
}
