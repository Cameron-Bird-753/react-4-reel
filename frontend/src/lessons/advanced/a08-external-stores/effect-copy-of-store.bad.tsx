// Lesson a08, Bad variant: every widget copies the store into its own state in
// an effect (docs/architecture/lessons-m16-spec.md section 0 and section a08).
// A copy written after the commit is already one step behind the store, and
// the two widgets' effects land at different times (the south widget waits for
// its slow chart), so a fast burst produces a commit where the north widget
// shows the new number and the south widget still shows the old one. The
// commit log keeps that line on screen: this is tearing, two values of one
// store inside one committed UI.
//
// Typed TypeScript: typed props, no `any`.
import { useEffect, useLayoutEffect, useRef, useState } from '@lab/react';
import { CommitLogView, useCommitLog } from './CommitLog';
import type { CommitReporter } from './CommitLog';
import { createMetricsStore } from './metricsStore';
import type { MetricsStore } from './metricsStore';

const WIDGET_IDS = ['north', 'south'] as const;
const BURST_DELAYS_MS = [0, 120, 240] as const;
// The south widget's copy waits for its chart to finish; the delay is fixed so
// the demo and its test always see the same disagreement.
const SLOW_COPY_MS = 80;

type CopyingWidgetProps = {
  store: MetricsStore;
  id: string;
  copyDelayMs: number;
  report: CommitReporter;
};

function CopyingWidget({ store, id, copyDelayMs, report }: CopyingWidgetProps) {
  // The widget's own copy of the store value. It starts at one snapshot and is
  // replaced later, by an effect, instead of being read during render.
  const [jobsPerMinute, setJobsPerMinute] = useState(
    () => store.getSnapshot().jobsPerMinute,
  );

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const unsubscribe = store.subscribe(() => {
      const next = store.getSnapshot().jobsPerMinute;
      if (copyDelayMs === 0) {
        setJobsPerMinute(next);
        return;
      }
      const timer = setTimeout(() => {
        timers.delete(timer);
        setJobsPerMinute(next);
      }, copyDelayMs);
      timers.add(timer);
    });

    return () => {
      unsubscribe();
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [store, copyDelayMs]);

  useLayoutEffect(() => {
    report(id, jobsPerMinute);
  }, [id, jobsPerMinute, report]);

  return (
    <article>
      <h4>
        Widget {id}
        {copyDelayMs > 0 ? ' (slow chart)' : ''}
      </h4>
      <p>Jobs per minute: {jobsPerMinute}</p>
    </article>
  );
}

export function EffectCopyOfStore() {
  const [store] = useState(() => createMetricsStore());
  const burstTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const { report, entries } = useCommitLog(WIDGET_IDS);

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
      <h3>Ops Dashboard: each widget keeps its own copy</h3>
      <p>
        Each widget subscribes to the store and then copies the value into its
        own state in an effect. The copies are written after the commit and at
        different times, so a fast burst leaves one commit showing two different
        numbers. Watch the commit log: a line with two numbers is the tearing.
      </p>

      <button type="button" onClick={sendBurst}>
        Send a burst of metric updates
      </button>

      <div>
        {WIDGET_IDS.map((id) => (
          <CopyingWidget
            key={id}
            store={store}
            id={id}
            copyDelayMs={id === 'south' ? SLOW_COPY_MS : 0}
            report={report}
          />
        ))}
      </div>

      <CommitLogView entries={entries} />

      <p>
        Nothing tells React that these two numbers belong to the same store
        version. Each widget rendered from its own copy, so one commit can show
        the new value next to the old one.
      </p>
    </div>
  );
}
