// Resource tracker (docs/architecture/engine-spec.md section 8).
//
// `startTracking(container)` patches the timer functions (step 1) and the
// window/document listener functions (step 2) for one demo session. A call is
// recorded only while a traced effect runs (owner from `getCurrentOwner`) or
// while a DOM event is dispatched inside the demo container (owner `null`);
// everything else - React, the app shell, tests - passes through untracked.
// `stop()` restores the exact originals, and starting a new session stops the
// active one first.

import type { ResourceType, Who } from './bus';
import { labBus } from './bus';
import { getCurrentOwner } from './owner';
import { labValues } from './values';

export type Resource = {
  id: number;
  type: ResourceType;
  label: string;
  owner: Who | null;
  alive: boolean;
  startedAt: number;
};

export type LabResourcesSnapshot = { resources: Resource[] };

// What `trackResource` hands to the simulated services: the record id and the
// function that stops it.
export type TrackedResource = { id: number; stop: () => void };

type Listener = () => void;

function nowMs(): number {
  return typeof performance === 'undefined' ? Date.now() : performance.now();
}

const records = new Map<number, Resource>();
const listeners = new Set<Listener>();
let nextId = 1;
let snapshot: LabResourcesSnapshot = { resources: [] };
let notificationScheduled = false;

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

// `getSnapshot` stays the same object until a record changes, so panels can
// use it with `useSyncExternalStore` (the same rule as `labValues`).
function rebuild(): void {
  snapshot = { resources: Array.from(records.values(), (record) => ({ ...record })) };
}

function addRecord(type: ResourceType, label: string, owner: Who | null): number {
  const id = nextId;
  nextId += 1;
  const record: Resource = {
    id,
    type,
    label,
    owner,
    alive: true,
    startedAt: nowMs(),
  };
  records.set(id, record);
  labBus.emit({ kind: 'resource-start', id, type, label, owner });
  rebuild();
  notify();
  return id;
}

function stopRecord(id: number): void {
  const record = records.get(id);
  if (!record || !record.alive) {
    return;
  }
  record.alive = false;
  labBus.emit({ kind: 'resource-stop', id });
  rebuild();
  notify();
}

function getSnapshot(): LabResourcesSnapshot {
  return snapshot;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function clear(): void {
  records.clear();
  nextId = 1;
  rebuild();
  notify();
}

// A leak is an alive resource whose owner has unmounted, or an owner-less one
// (started during a DOM event) while the demo itself is unmounted.
function isLeak(record: Resource): boolean {
  if (!record.alive) {
    return false;
  }
  if (record.owner === null) {
    return !labValues.isDemoMounted();
  }
  return !labValues.isMounted(record.owner);
}

// ---------------------------------------------------------------------------
// Tracking session and the "inside a DOM event in the container" flag.

type Session = {
  restore: () => void;
  removeGuards: () => void;
};

type TrackingContext = { tracked: boolean; owner: Who | null };

let activeSession: Session | null = null;
// Set by the capture listener on the container, cleared by its bubble listener
// (and, as a fallback, by a microtask after the event finished). Timers and
// listeners started in a demo event handler have no effect owner, so they are
// attributed with owner `null` instead.
let inContainerEvent = false;
// Interior calls of the simulated services (their own delay/interval timers)
// must not appear as timers in the panel; `runUntracked` suppresses them.
let suppressed = 0;

function trackingContext(): TrackingContext {
  const owner = getCurrentOwner();
  if (activeSession === null || suppressed > 0) {
    return { tracked: false, owner };
  }
  return { tracked: owner !== null || inContainerEvent, owner };
}

// The simulated services (step 3) report themselves as `request` or
// `subscription` while pending. They are tracked under the same rule: only
// from an effect (owner) or from an event inside the demo container.
export function trackResource(
  type: ResourceType,
  label: string,
  owner: Who | null,
): TrackedResource | null {
  const context = trackingContext();
  if (!context.tracked) {
    return null;
  }
  const id = addRecord(type, label, owner);
  return { id, stop: () => stopRecord(id) };
}

// Used by `services.ts` for the timers that implement a request delay or a
// socket interval: they pass through the patched functions without a record.
export function runUntracked<T>(run: () => T): T {
  suppressed += 1;
  try {
    return run();
  } finally {
    suppressed -= 1;
  }
}

// The demo's React root is a child of the container, so both the capture and
// the bubble listener run around every handler in the demo. Events that do not
// bubble, or a handler that stops propagation, still get the microtask clear.
const CONTAINER_EVENT_TYPES = [
  'click',
  'dblclick',
  'change',
  'input',
  'submit',
  'keydown',
  'keyup',
  'pointerdown',
  'pointerup',
  'mousedown',
  'mouseup',
  'touchstart',
  'touchend',
  'focusin',
  'focusout',
  'scroll',
  'wheel',
  'dragstart',
  'drop',
] as const;

function installContainerGuards(container: HTMLElement): () => void {
  const enter = () => {
    inContainerEvent = true;
  };
  const leave = () => {
    inContainerEvent = false;
    queueMicrotask(() => {
      inContainerEvent = false;
    });
  };
  for (const type of CONTAINER_EVENT_TYPES) {
    container.addEventListener(type, enter, true);
    container.addEventListener(type, leave, false);
  }
  return () => {
    for (const type of CONTAINER_EVENT_TYPES) {
      container.removeEventListener(type, enter, true);
      container.removeEventListener(type, leave, false);
    }
  };
}

// ---------------------------------------------------------------------------
// Timer functions.

type HostFunction = (...args: unknown[]) => unknown;
type AnyHost = Record<string, unknown>;

type FunctionPatch = {
  host: AnyHost;
  name: string;
  original: HostFunction;
};

const patches: FunctionPatch[] = [];
// Patched `setTimeout`/`setInterval` handle -> record id. Both clear functions
// accept either handle (browsers share one timer pool), so clearing a timeout
// started by `setInterval` also stops its record.
let timerHandles = new Map<unknown, number>();

function patchFunction(
  host: AnyHost,
  name: string,
  replacement: (original: HostFunction) => HostFunction,
): void {
  const original = host[name];
  if (typeof original !== 'function') {
    return;
  }
  const typed = original as HostFunction;
  host[name] = replacement(typed);
  patches.push({ host, name, original: typed });
}

function installTimers(host: AnyHost): void {
  patchFunction(host, 'setTimeout', (original) => (...args) => startTimeout(original, args));
  patchFunction(host, 'setInterval', (original) => (...args) => startInterval(original, args));
  patchFunction(host, 'clearTimeout', (original) => (...args) => clearTimer(original, args));
  patchFunction(host, 'clearInterval', (original) => (...args) => clearTimer(original, args));
}

function rememberTimer(handle: unknown, id: number): void {
  if (handle !== undefined) {
    timerHandles.set(handle, id);
  }
}

function startTimeout(original: HostFunction, args: unknown[]): unknown {
  const context = trackingContext();
  const [handler, delay, ...rest] = args;
  // A string handler (legacy HTML timeout code) cannot be wrapped to learn
  // when it fires, so it always passes through untracked.
  if (!context.tracked || typeof handler !== 'function') {
    return original(...args);
  }
  const ms = typeof delay === 'number' ? delay : 0;
  const id = addRecord('timeout', `setTimeout ${ms} ms`, context.owner);
  // The wrapper needs the handle to forget the timer when it fires, and the
  // handle only exists after the real `setTimeout` returned.
  const timer: { handle?: unknown } = {};
  const wrapped = function (this: unknown, ...callArgs: unknown[]): unknown {
    // Firing is also a stop: the timeout is no longer alive.
    if (timer.handle !== undefined) {
      timerHandles.delete(timer.handle);
    }
    stopRecord(id);
    return (handler as HostFunction).apply(this, callArgs);
  };
  timer.handle = original(wrapped, delay, ...rest);
  rememberTimer(timer.handle, id);
  return timer.handle;
}

function startInterval(original: HostFunction, args: unknown[]): unknown {
  const context = trackingContext();
  const [handler, delay, ...rest] = args;
  if (!context.tracked || typeof handler !== 'function') {
    return original(...args);
  }
  const ms = typeof delay === 'number' ? delay : 0;
  const id = addRecord('interval', `setInterval ${ms} ms`, context.owner);
  const handle = original(handler, delay, ...rest);
  rememberTimer(handle, id);
  return handle;
}

function clearTimer(original: HostFunction, args: unknown[]): void {
  original(...args);
  const handle = args[0];
  const id = timerHandles.get(handle);
  if (id !== undefined) {
    timerHandles.delete(handle);
    stopRecord(id);
  }
}

// ---------------------------------------------------------------------------
// Public tracker.

function stopTracking(): void {
  const session = activeSession;
  if (!session) {
    return;
  }
  activeSession = null;
  session.restore();
  session.removeGuards();
  timerHandles = new Map();
  inContainerEvent = false;
  suppressed = 0;
}

export function startTracking(container: HTMLElement): () => void {
  // One session at a time: starting a new one stops the active one first.
  stopTracking();

  patches.length = 0;
  timerHandles = new Map();
  inContainerEvent = false;
  suppressed = 0;

  const removeGuards = installContainerGuards(container);

  const globalHost = globalThis as unknown as AnyHost;
  installTimers(globalHost);
  // In the browser `window` is usually `globalThis`, but jsdom and some hosts
  // keep them apart; patch both so the demo's calls are seen either way.
  if (typeof window !== 'undefined' && (window as unknown as AnyHost) !== globalHost) {
    installTimers(window as unknown as AnyHost);
  }

  const session: Session = {
    restore() {
      for (const patch of patches) {
        patch.host[patch.name] = patch.original;
      }
      patches.length = 0;
    },
    removeGuards,
  };
  activeSession = session;

  // A stale stop from an earlier session must not stop the newer one.
  return () => {
    if (activeSession === session) {
      stopTracking();
    }
  };
}

export const labResources = {
  getSnapshot,
  subscribe,
  clear,
  isLeak,
};
