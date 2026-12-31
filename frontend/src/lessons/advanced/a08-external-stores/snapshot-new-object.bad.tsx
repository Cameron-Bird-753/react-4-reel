// Lesson a08, Bad variant: getSnapshot returns a new object on every call
// (docs/architecture/lessons-m16-spec.md section 0 and section a08). React
// calls getSnapshot to read the store, compares the result with the previous
// one and finds it "changed" every time, so it re-renders over and over. In
// development React prints "The result of getSnapshot should be cached to
// avoid an infinite loop". The guard stops the loop after 50 checks so the
// page stays usable; the message on screen is the lesson's wrong result.
//
// Typed TypeScript: typed props, no `any`.
import { useRef, useSyncExternalStore } from '@lab/react';
import type { Metrics } from './metricsStore';

// The guard: after this many getSnapshot calls the demo returns one stable
// object, which ends the loop. 50 checks is below React's own update-depth
// limit, so the page never crashes.
const MAX_SNAPSHOT_CHECKS = 50;

// One stable fallback, used once the guard has tripped.
const SETTLED_SNAPSHOT: Metrics = { jobsPerMinute: 12, step: 0 };

// A store that never notifies: the endless renders come from the changing
// snapshot alone, which is exactly the bug this variant shows.
function subscribeNever(): () => void {
  return () => undefined;
}

export function SnapshotNewObject() {
  const guard = useRef({ checks: 0, stopped: false });

  const metrics = useSyncExternalStore(subscribeNever, () => {
    guard.current.checks += 1;
    if (guard.current.checks > MAX_SNAPSHOT_CHECKS) {
      guard.current.stopped = true;
      return SETTLED_SNAPSHOT;
    }
    // A fresh object each call: React cannot tell this from a real change.
    return { jobsPerMinute: 12 + guard.current.checks, step: guard.current.checks };
  });

  return (
    <div>
      <h3>Ops Dashboard: a snapshot that is a new object every time</h3>
      <p>
        The store&apos;s getSnapshot builds a fresh object on every call. React
        reads the store, compares the result with the previous one, sees a
        &quot;new&quot; value and renders again, over and over. The Console shows:
        &quot;The result of getSnapshot should be cached to avoid an infinite
        loop&quot;.
      </p>
      <p>Snapshot checks so far: {guard.current.checks}</p>
      {guard.current.stopped ? (
        <p role="alert">
          Stopped after {MAX_SNAPSHOT_CHECKS} snapshot checks: the snapshot kept
          changing, so React kept re-rendering and the page would never settle.
        </p>
      ) : null}
      <p>Jobs per minute: {metrics.jobsPerMinute}</p>
      <p>
        Fix: keep the snapshot in a variable inside the store and return that
        same object until the value really changes, so two calls with no update
        in between return the identical object.
      </p>
    </div>
  );
}
