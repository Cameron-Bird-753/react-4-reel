// The tiny external store used by lesson a08 (docs/architecture/
// lessons-m16-spec.md section 0 and section a08). It is the "store module" the
// Good demo reads: subscribe registers a listener and returns the function
// that removes it; getSnapshot returns the current value and, crucially, the
// same object until the value really changes, so React can tell "nothing
// happened" from "the store moved". The live feed comes from fakeSocket, the
// same simulated service the other lab lessons use.
//
// This module is plain TypeScript with no hooks: the demos create one store per
// mount and pass it to their widgets.
import { fakeSocket } from '../../../lab/services';

export const METRICS_ROOM = 'ops-dashboard-metrics';

// One socket message per interval. Kept long so a test that triggers the burst
// button is not interrupted by the live feed tick.
export const LIVE_METRICS_INTERVAL_MS = 2500;

export type Metrics = {
  jobsPerMinute: number;
  // How many updates the store has published; only used to show movement.
  step: number;
};

export type MetricsStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => Metrics;
  // Opens the fake socket and returns the function that closes it.
  connect: () => () => void;
  // Publishes one new value; the lesson's burst buttons call it on a timer.
  bump: () => void;
};

export function createMetricsStore(initialJobsPerMinute = 12): MetricsStore {
  // The snapshot is replaced (not mutated) on every update. getSnapshot returns
  // this exact object between updates, which is what useSyncExternalStore
  // compares against to decide whether anything changed.
  let snapshot: Metrics = { jobsPerMinute: initialJobsPerMinute, step: 0 };
  const listeners = new Set<() => void>();

  function bump(): void {
    snapshot = { jobsPerMinute: snapshot.jobsPerMinute + 1, step: snapshot.step + 1 };
    for (const listener of [...listeners]) {
      listener();
    }
  }

  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot(): Metrics {
      return snapshot;
    },
    connect(): () => void {
      const socket = fakeSocket(METRICS_ROOM, { intervalMs: LIVE_METRICS_INTERVAL_MS });
      return socket.subscribe(() => {
        bump();
      });
    },
    bump,
  };
}
