// Lab settings (docs/architecture/engine-spec.md section 8).
//
// One small store for the values the demo controls change and the simulated
// services read. `networkDelayMs` is the "Slow network" slider (0-3000 ms);
// `fakeApi` uses it when its own `delayMs` is not given.

export type LabSettings = {
  networkDelayMs: number;
};

export const DEFAULT_NETWORK_DELAY_MS = 600;

type Listener = () => void;

let settings: LabSettings = { networkDelayMs: DEFAULT_NETWORK_DELAY_MS };
const listeners = new Set<Listener>();
let notificationScheduled = false;

// Like the trace stores: one notification per microtask batch, never
// synchronously inside a render.
function notify(): void {
  if (notificationScheduled) {
    return;
  }
  notificationScheduled = true;
  queueMicrotask(() => {
    notificationScheduled = false;
    for (const listener of Array.from(listeners)) {
      listener();
    }
  });
}

function get(): LabSettings {
  return settings;
}

function set(patch: Partial<LabSettings>): void {
  const next = { ...settings, ...patch };
  if (next.networkDelayMs === settings.networkDelayMs) {
    return;
  }
  settings = next;
  notify();
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const labSettings = { get, set, subscribe };
