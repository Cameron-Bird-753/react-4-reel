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

// How to really stop a tracked timer, listener or socket, by record id, while
// its session is active. What is still here when the session ends is a leak of
// the demo and moves to `leftovers`: it keeps running, so a remount still shows
// the bug, until DemoLab calls `stopLeftovers`.
let disposers = new Map<number, () => void>();
// The same for resources without a record. Stopping one twice is harmless.
let hiddenDisposers: (() => void)[] = [];
let leftovers: Array<() => void> = [];

// Called when the learner leaves the demo for good (Reset, StrictMode switch,
// another variant or page), so an old leak does not run on in the next demo.
export function stopLeftovers(): void {
  const pending = leftovers;
  leftovers = [];
  for (const dispose of pending) {
    dispose();
  }
}

function stopRecord(id: number): void {
  const record = records.get(id);
  if (!record || !record.alive) {
    return;
  }
  record.alive = false;
  disposers.delete(id);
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
  dispose?: () => void,
): TrackedResource | null {
  const context = trackingContext();
  if (!context.tracked) {
    // Started during render: the panel has no owner to show it under, but the
    // end of the session must still stop it (the i09 subscribe-in-render demo).
    if (dispose && activeSession !== null && suppressed === 0) {
      hiddenDisposers.push(dispose);
    }
    return null;
  }
  const id = addRecord(type, label, owner);
  const record = records.get(id);
  if (dispose) {
    disposers.set(id, dispose);
  }
  return {
    id,
    // Ids restart with a new session: a late stop from an older session must
    // not stop the new record that has the same id.
    stop: () => {
      if (records.get(id) === record) {
        stopRecord(id);
      }
    },
  };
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

// ---------------------------------------------------------------------------
// Listener functions on `window` and `document`.

type ListenerHostName = 'window' | 'document';

type TrackedListener = {
  // The patched host object (`window`/`document` in this environment), so a
  // capture on `window` is not removed by an equal call on `document`.
  host: AnyHost;
  type: string;
  listener: HostFunction;
  capture: boolean;
  id: number;
};

// A session's tracked listeners; cleared when the session stops. The records
// themselves stay in `records` so leaks remain visible.
let trackedListeners: TrackedListener[] = [];

function isRecordAlive(id: number): boolean {
  return records.get(id)?.alive ?? false;
}

// `capture` is either the boolean shorthand or `options.capture`; everything
// else means the default `false` (engine-spec section 8).
function normalizeCapture(options: unknown): boolean {
  if (typeof options === 'boolean') {
    return options;
  }
  if (options !== null && typeof options === 'object' && 'capture' in options) {
    return Boolean((options as { capture?: unknown }).capture);
  }
  return false;
}

function installListeners(host: AnyHost, hostName: ListenerHostName): void {
  patchFunction(
    host,
    'addEventListener',
    (original) =>
      (...args) =>
        addListener(hostName, host, original, args),
  );
  patchFunction(
    host,
    'removeEventListener',
    (original) =>
      (...args) =>
        removeListener(host, original, args),
  );
}

function findTrackedListener(
  host: AnyHost,
  type: string,
  listener: HostFunction,
  capture: boolean,
): number {
  return trackedListeners.findIndex(
    (entry) =>
      isRecordAlive(entry.id) &&
      entry.host === host &&
      entry.type === type &&
      entry.listener === listener &&
      entry.capture === capture,
  );
}

function addListener(
  hostName: ListenerHostName,
  host: AnyHost,
  original: HostFunction,
  args: unknown[],
): unknown {
  const [type, listener, options] = args;
  const context = trackingContext();
  if (!context.tracked || typeof type !== 'string' || typeof listener !== 'function') {
    return original(...args);
  }
  const capture = normalizeCapture(options);
  const typedListener = listener as HostFunction;
  const duplicate = findTrackedListener(host, type, typedListener, capture) !== -1;
  const result = original(...args);
  // The browser ignores a duplicate add; do not count it as a second resource.
  if (duplicate) {
    return result;
  }
  const id = addRecord('listener', `${hostName} ${type} listener`, context.owner);
  trackedListeners.push({ host, type, listener: typedListener, capture, id });
  disposers.set(id, () => {
    (host.removeEventListener as HostFunction).call(host, type, typedListener, capture);
  });
  return result;
}

function removeListener(host: AnyHost, original: HostFunction, args: unknown[]): unknown {
  const result = original(...args);
  const [type, listener, options] = args;
  if (typeof type !== 'string' || typeof listener !== 'function') {
    return result;
  }
  const capture = normalizeCapture(options);
  const index = findTrackedListener(host, type, listener as HostFunction, capture);
  if (index !== -1) {
    const [entry] = trackedListeners.splice(index, 1);
    stopRecord(entry.id);
  }
  return result;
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
  const record = records.get(id);
  // The wrapper needs the handle to forget the timer when it fires, and the
  // handle only exists after the real `setTimeout` returned.
  const timer: { handle?: unknown } = {};
  const wrapped = function (this: unknown, ...callArgs: unknown[]): unknown {
    // Firing is also a stop: the timeout is no longer alive.
    if (timer.handle !== undefined) {
      timerHandles.delete(timer.handle);
    }
    // Ids restart with a new session (see trackResource).
    if (records.get(id) === record) {
      stopRecord(id);
    }
    return (handler as HostFunction).apply(this, callArgs);
  };
  timer.handle = original(wrapped, delay, ...rest);
  rememberTimer(timer.handle, id);
  disposers.set(id, () => clearTimeout(timer.handle as ReturnType<typeof setTimeout>));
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
  disposers.set(id, () => clearInterval(handle as ReturnType<typeof setInterval>));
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
  leftovers.push(...disposers.values(), ...hiddenDisposers);
  disposers = new Map();
  hiddenDisposers = [];
  timerHandles = new Map();
  trackedListeners = [];
  inContainerEvent = false;
  suppressed = 0;
}

export function startTracking(container: HTMLElement): () => void {
  // One session at a time: starting a new one stops the active one first.
  stopTracking();

  patches.length = 0;
  timerHandles = new Map();
  trackedListeners = [];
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

  // Listener calls happen on `window` and `document` (engine-spec section 8).
  if (typeof window !== 'undefined') {
    const windowHost = window as unknown as AnyHost;
    installListeners(windowHost === globalHost ? globalHost : windowHost, 'window');
  }
  if (typeof document !== 'undefined') {
    installListeners(document as unknown as AnyHost, 'document');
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
