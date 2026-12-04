// Trace event bus (docs/architecture/engine-spec.md section 4).
//
// Demo code emits lifecycle events while it runs; the panels read them from
// another React root. Subscribers are notified once per microtask, never
// synchronously during a render.

export type Who = { comp: string; instance: number };

export type ResourceType = 'interval' | 'timeout' | 'listener' | 'subscription' | 'request';

export type TracePayload =
  | ({ kind: 'render' } & Who)
  | { kind: 'commit'; phase: 'mount' | 'update' | 'nested-update' }
  | ({
      kind: 'effect-run';
      effect: number;
      layout: boolean;
      deps: 'mount' | 'none' | number[];
    } & Who)
  | ({ kind: 'cleanup'; effect: number; layout: boolean } & Who)
  | ({ kind: 'unmount' } & Who)
  | ({ kind: 'set-state'; hook: number; from: unknown; to: unknown } & Who)
  | ({ kind: 'dispatch'; hook: number; action: unknown } & Who)
  | {
      kind: 'resource-start';
      id: number;
      type: ResourceType;
      label: string;
      owner: Who | null;
    }
  | { kind: 'resource-stop'; id: number };

// `seq` counts events in the current session (it restarts on `clear`), `t` is
// milliseconds since the last `clear()`.
export type TraceEvent = { seq: number; t: number; devRerun?: boolean } & TracePayload;

// What a caller hands to `emit`; the bus adds `seq` and `t` itself.
export type TraceEventInput = TracePayload;

export type TraceEventPatch = { devRerun?: boolean };

type Listener = () => void;

function nowMs(): number {
  return typeof performance === 'undefined' ? Date.now() : performance.now();
}

let seq = 0;
let events: TraceEvent[] = [];
let clearedAt = nowMs();
const listeners = new Set<Listener>();
let notificationScheduled = false;

// One notification per microtask batch: every change made in the same tick is
// visible when the listener finally runs.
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

function emit(event: TraceEventInput): number {
  seq += 1;
  events.push({ ...event, seq, t: Math.max(0, nowMs() - clearedAt) });
  notify();
  return seq;
}

function amend(seqToAmend: number, patch: TraceEventPatch): void {
  const event = events.find((candidate) => candidate.seq === seqToAmend);
  if (!event) {
    return;
  }
  Object.assign(event, patch);
  notify();
}

function getEvents(): TraceEvent[] {
  // A copy, so panels cannot change the bus by mutating the array they get.
  return events.slice();
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function clear(): void {
  seq = 0;
  events = [];
  clearedAt = nowMs();
  notify();
}

export const labBus = { emit, amend, getEvents, subscribe, clear };
