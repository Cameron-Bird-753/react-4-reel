// Lesson a08, Good variant: a live metrics dashboard where every widget reads
// one external store (docs/architecture/lessons-m16-spec.md section 0 and
// section a08; docs/architecture/lesson-spec.md sections 2 and 5). The store
// lives beside this file in `metricsStore.ts`; it has subscribe and getSnapshot
// and is updated by the fake socket. The widgets do not copy anything: each one
// calls useSyncExternalStore with the same functions, so React re-reads the
// store before it commits and re-renders if the value changed during the
// render. Every commit therefore shows the same number in every widget, even
// while a burst of updates arrives.
//
// Typed TypeScript: typed props, no `any`.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from '@lab/react';
import { CommitLogView, useCommitLog } from './CommitLog';
import type { CommitReporter } from './CommitLog';
import { createMetricsStore } from './metricsStore';
import type { MetricsStore } from './metricsStore';

// Fixed ids and burst timing keep the demo, and its test, reproducible.
const WIDGET_IDS = ['north', 'south'] as const;
const BURST_DELAYS_MS = [0, 120, 240] as const;

type WidgetProps = {
  store: MetricsStore;
  id: string;
  report: CommitReporter;
};

// A widget reads the store through useSyncExternalStore: React calls
// getSnapshot while rendering and checks it again before committing, so the
// value this widget shows belongs to the same store version as its siblings.
function LiveMetricsWidget({ store, id, report }: WidgetProps) {
  const metrics = useSyncExternalStore(store.subscribe, store.getSnapshot);

  useLayoutEffect(() => {
    report(id, metrics.jobsPerMinute);
  }, [id, metrics.jobsPerMinute, report]);

  return (
    <article>
      <h4>Widget {id}</h4>
      <p>Jobs per minute: {metrics.jobsPerMinute}</p>
    </article>
  );
}

export function MetricsStoreDemo() {
  const [store] = useState(() => createMetricsStore());
  const burstTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const { report, entries } = useCommitLog(WIDGET_IDS);

  // The effect owns the socket subscription: it opens the feed after mount and
  // closes it on unmount, the same cleanup rule the intermediate lessons teach.
  useEffect(() => store.connect(), [store]);

  useEffect(
    () => () => {
      for (const timer of burstTimers.current) {
        clearTimeout(timer);
      }
    },
    [],
  );

  function sendBurst() {
    for (const timer of burstTimers.current) {
      clearTimeout(timer);
    }
    burstTimers.current = BURST_DELAYS_MS.map((delay) =>
      setTimeout(() => {
        store.bump();
      }, delay),
    );
  }

  return (
    <div>
      <h3>Ops Dashboard: one store, every widget in step</h3>
      <p>
        The live feed is one small store. Both widgets subscribe to the same
        store and read it with useSyncExternalStore, so a commit never shows two
        different numbers. Press the burst button: several updates arrive
        quickly, and every widget changes together.
      </p>

      <button type="button" onClick={sendBurst}>
        Send a burst of metric updates
      </button>
      <p>One live subscription: the metrics socket.</p>

      <div>
        {WIDGET_IDS.map((id) => (
          <LiveMetricsWidget key={id} store={store} id={id} report={report} />
        ))}
      </div>

      <CommitLogView entries={entries} />

      <p>
        The widgets copy nothing. They hand React the store&apos;s subscribe and
        getSnapshot functions; before a commit React re-reads the snapshot and
        renders again if the store moved, so both widgets show the same version.
      </p>
    </div>
  );
}
