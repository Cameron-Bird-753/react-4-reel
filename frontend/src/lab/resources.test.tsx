import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useEffect } from '@lab/react';
import type { TraceEvent } from './bus';
import { labBus } from './bus';
import { traceComponent } from './jsx-runtime';
import { labResources, startTracking, stopLeftovers, trackResource } from './resources';
import type { Resource } from './resources';
import type { ResourceType } from './bus';
import { labValues } from './values';

type TimerHandle = ReturnType<typeof setInterval>;

let intervalHandle: TimerHandle | null = null;
let timeoutFired = false;
let removeCapturedListener: ((capture: boolean) => void) | null = null;

function IntervalEffect() {
  useEffect(() => {
    intervalHandle = setInterval(() => {}, 1000);
    return () => {
      if (intervalHandle !== null) {
        clearInterval(intervalHandle);
      }
    };
  }, []);

  return <p>interval probe</p>;
}

function IntervalWithoutCleanup() {
  useEffect(() => {
    intervalHandle = setInterval(() => {}, 1000);
  }, []);

  return <p>leaky interval probe</p>;
}

function TimeoutEffect() {
  useEffect(() => {
    setTimeout(() => {
      timeoutFired = true;
    }, 10);
  }, []);

  return <p>timeout probe</p>;
}

function ListenerEffect() {
  useEffect(() => {
    const onResize = () => {};
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return <p>listener probe</p>;
}

function ListenerWithoutCleanup() {
  useEffect(() => {
    window.addEventListener('resize', () => {});
  }, []);

  return <p>leaky listener probe</p>;
}

function ClickAddsListener() {
  return (
    <button
      type="button"
      onClick={() => {
        window.addEventListener('resize', () => {});
      }}
    >
      Add a listener
    </button>
  );
}

function CaptureListener() {
  useEffect(() => {
    const onResize = () => {};
    window.addEventListener('resize', onResize, true);
    removeCapturedListener = (capture) => window.removeEventListener('resize', onResize, capture);
  }, []);

  return <p>capture listener probe</p>;
}

const TracedInterval = traceComponent(IntervalEffect);
const TracedLeakyInterval = traceComponent(IntervalWithoutCleanup);
const TracedTimeout = traceComponent(TimeoutEffect);
const TracedListener = traceComponent(ListenerEffect);
const TracedLeakyListener = traceComponent(ListenerWithoutCleanup);
const TracedClickAddsListener = traceComponent(ClickAddsListener);
const TracedCaptureListener = traceComponent(CaptureListener);

const resources = (): Resource[] => labResources.getSnapshot().resources;
const alive = (type?: ResourceType): Resource[] =>
  resources().filter((record) => record.alive && (type === undefined || record.type === type));
const resourceEvents = (): TraceEvent[] =>
  labBus.getEvents().filter((event) => event.kind === 'resource-start' || event.kind === 'resource-stop');

let container: HTMLElement;
let stopTracking: (() => void) | null = null;

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
  intervalHandle = null;
  timeoutFired = false;
  removeCapturedListener = null;
  container = document.createElement('div');
  document.body.append(container);
});

afterEach(() => {
  stopTracking?.();
  stopTracking = null;
  cleanup();
  container.remove();
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

// Starts a tracker session on the test container; `stopTracking` lets the
// afterEach cleanup stop it even when a test fails before its own `stop()`.
function startSession(): void {
  stopTracking = startTracking(container);
}

// DemoLab mounts the demo into a fresh child div inside the tracked container,
// so the React root's own bubble listeners run before the container guard
// clears the in-event flag. The tests use the same shape.
function renderDemo(element: ReactElement) {
  const demo = document.createElement('div');
  container.append(demo);
  return render(element, { container: demo });
}

it('records an interval started in a traced effect with its owner', () => {
  startSession();

  renderDemo(<TracedInterval />);

  const [record] = resources();
  expect(record).toMatchObject({
    type: 'interval',
    label: 'setInterval 1000 ms',
    owner: { comp: 'IntervalEffect', instance: 1 },
    alive: true,
  });
  expect(typeof record.startedAt).toBe('number');
  expect(record.startedAt).toBeGreaterThanOrEqual(0);

  const [started] = resourceEvents() as (TraceEvent & { kind: 'resource-start' })[];
  expect(started).toMatchObject({
    kind: 'resource-start',
    id: record.id,
    type: 'interval',
    label: 'setInterval 1000 ms',
    owner: { comp: 'IntervalEffect', instance: 1 },
  });
});

it('stops the interval record when clearInterval is called', () => {
  startSession();
  renderDemo(<TracedInterval />);
  const [record] = resources();

  clearInterval(intervalHandle as TimerHandle);

  expect(resources()[0]).toMatchObject({ id: record.id, alive: false });
  const stopped = labBus
    .getEvents()
    .find((event): event is TraceEvent & { kind: 'resource-stop' } => event.kind === 'resource-stop');
  expect(stopped).toMatchObject({ kind: 'resource-stop', id: record.id });
});

it('stops a timeout record when the timeout fires', async () => {
  startSession();

  renderDemo(<TracedTimeout />);
  expect(resources()[0]).toMatchObject({
    type: 'timeout',
    label: 'setTimeout 10 ms',
    alive: true,
  });

  await waitFor(() => expect(timeoutFired).toBe(true));

  expect(resources()[0].alive).toBe(false);
  expect(labBus.getEvents().filter((event) => event.kind === 'resource-stop')).toHaveLength(1);
});

it('passes timers started outside an owner and outside the container through untracked', () => {
  startSession();

  const handle = setTimeout(() => {}, 50);
  expect(resources()).toEqual([]);
  expect(resourceEvents()).toEqual([]);

  clearTimeout(handle);
  expect(resources()).toEqual([]);
  expect(resourceEvents()).toEqual([]);
});

it('restores the exact originals and a second session stops the first', () => {
  const originals = {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    windowSetTimeout: window.setTimeout,
    windowSetInterval: window.setInterval,
    windowAddEventListener: window.addEventListener,
    windowRemoveEventListener: window.removeEventListener,
    documentAddEventListener: document.addEventListener,
    documentRemoveEventListener: document.removeEventListener,
  };

  const firstContainer = document.createElement('div');
  const secondContainer = document.createElement('div');
  document.body.append(firstContainer, secondContainer);

  const stopFirst = startTracking(firstContainer);
  expect(globalThis.setTimeout).not.toBe(originals.setTimeout);
  expect(globalThis.setInterval).not.toBe(originals.setInterval);
  expect(globalThis.clearTimeout).not.toBe(originals.clearTimeout);
  expect(globalThis.clearInterval).not.toBe(originals.clearInterval);
  expect(window.setTimeout).not.toBe(originals.windowSetTimeout);
  expect(window.addEventListener).not.toBe(originals.windowAddEventListener);
  expect(document.addEventListener).not.toBe(originals.documentAddEventListener);

  const stopSecond = startTracking(secondContainer);
  // The second session patched again; the stale stop must not restore.
  stopFirst();
  expect(globalThis.setTimeout).not.toBe(originals.setTimeout);

  stopSecond();
  expect(globalThis.setTimeout).toBe(originals.setTimeout);
  expect(globalThis.setInterval).toBe(originals.setInterval);
  expect(globalThis.clearTimeout).toBe(originals.clearTimeout);
  expect(globalThis.clearInterval).toBe(originals.clearInterval);
  expect(window.setTimeout).toBe(originals.windowSetTimeout);
  expect(window.setInterval).toBe(originals.windowSetInterval);
  expect(window.addEventListener).toBe(originals.windowAddEventListener);
  expect(window.removeEventListener).toBe(originals.windowRemoveEventListener);
  expect(document.addEventListener).toBe(originals.documentAddEventListener);
  expect(document.removeEventListener).toBe(originals.documentRemoveEventListener);

  firstContainer.remove();
  secondContainer.remove();
});

it('is not a leak while the owner is mounted but is one after it unmounts', async () => {
  startSession();

  const view = renderDemo(<TracedLeakyInterval />);
  expect(alive('interval')).toHaveLength(1);
  expect(labResources.isLeak(resources()[0])).toBe(false);

  view.unmount();
  await waitFor(() => expect(labResources.isLeak(resources()[0])).toBe(true));

  expect(resources()[0]).toMatchObject({
    type: 'interval',
    alive: true,
    owner: { comp: 'IntervalWithoutCleanup', instance: 1 },
  });
});

it('records a window listener and stops it when the cleanup removes it', async () => {
  startSession();

  const view = renderDemo(<TracedListener />);
  const [record] = resources();
  expect(record).toMatchObject({
    type: 'listener',
    label: 'window resize listener',
    owner: { comp: 'ListenerEffect', instance: 1 },
    alive: true,
  });

  view.unmount();
  await waitFor(() => expect(resources()[0].alive).toBe(false));

  const stopped = labBus
    .getEvents()
    .find((event): event is TraceEvent & { kind: 'resource-stop' } => event.kind === 'resource-stop');
  expect(stopped).toMatchObject({ kind: 'resource-stop', id: record.id });
});

it('piles up a listener added on every mount and marks every copy as a leak', async () => {
  startSession();

  for (let mount = 0; mount < 3; mount += 1) {
    const view = renderDemo(<TracedLeakyListener />);
    view.unmount();
    await waitFor(() =>
      expect(resources().filter((record) => record.alive)).toHaveLength(mount + 1),
    );
  }

  const listeners = resources().filter((record) => record.alive);
  expect(listeners).toHaveLength(3);
  expect(listeners.map((record) => record.owner)).toEqual([
    { comp: 'ListenerWithoutCleanup', instance: 1 },
    { comp: 'ListenerWithoutCleanup', instance: 2 },
    { comp: 'ListenerWithoutCleanup', instance: 3 },
  ]);
  expect(listeners.every((record) => record.label === 'window resize listener')).toBe(true);
  expect(listeners.every((record) => labResources.isLeak(record))).toBe(true);
});

it('tracks a listener added in a click handler with owner null and leaks after the demo unmounts', () => {
  startSession();
  labValues.setDemoMounted(true);

  renderDemo(<TracedClickAddsListener />);
  fireEvent.click(screen.getByRole('button', { name: 'Add a listener' }));

  const [record] = resources();
  expect(record).toMatchObject({
    type: 'listener',
    label: 'window resize listener',
    owner: null,
    alive: true,
  });
  expect(labResources.isLeak(record)).toBe(false);

  labValues.setDemoMounted(false);

  expect(labResources.isLeak(resources()[0])).toBe(true);
});

it('matches a removed listener by type, function and capture flag', () => {
  startSession();
  renderDemo(<TracedCaptureListener />);
  expect(resources()[0]).toMatchObject({
    type: 'listener',
    label: 'window resize listener',
    alive: true,
  });

  removeCapturedListener?.(false);
  expect(resources()[0].alive).toBe(true);

  removeCapturedListener?.(true);
  expect(resources()[0].alive).toBe(false);
});

it('ignores a late stop from an older session when the id is in use again', () => {
  const container = document.createElement('div');
  document.body.append(container);
  const track = (label: string) => {
    let resource: ReturnType<typeof trackResource> = null;
    const onClick = () => {
      resource = trackResource('request', label, null);
    };
    const button = document.createElement('button');
    button.addEventListener('click', onClick);
    container.append(button);
    button.click();
    return resource as ReturnType<typeof trackResource>;
  };

  const stopFirst = startTracking(container);
  const old = track('request /old');
  stopFirst();
  labResources.clear();

  const stopSecond = startTracking(container);
  const current = track('request /new');
  expect(current?.id).toBe(old?.id);

  old?.stop();
  expect(labResources.getSnapshot().resources).toMatchObject([
    { label: 'request /new', alive: true },
  ]);
  current?.stop();
  expect(labResources.getSnapshot().resources).toMatchObject([
    { label: 'request /new', alive: false },
  ]);
  stopSecond();
  container.remove();
});

it('ignores an old timeout that fires when its id is in use again', () => {
  vi.useFakeTimers();
  try {
    const container = document.createElement('div');
    const button = document.createElement('button');
    container.append(button);
    document.body.append(container);
    const inClick = (run: () => void) => {
      button.addEventListener('click', run, { once: true });
      button.click();
    };

    const stopFirst = startTracking(container);
    inClick(() => setTimeout(() => {}, 300));
    stopFirst();
    labResources.clear();

    const stopSecond = startTracking(container);
    inClick(() => setInterval(() => {}, 1000));
    vi.advanceTimersByTime(400);

    expect(labResources.getSnapshot().resources).toMatchObject([
      { type: 'interval', alive: true },
    ]);
    stopSecond();
    stopLeftovers();
    expect(vi.getTimerCount()).toBe(0);
    container.remove();
  } finally {
    vi.useRealTimers();
  }
});

it('stops a resource that was started during render, although the panel does not list it', () => {
  const container = document.createElement('div');
  const dispose = vi.fn();

  const stop = startTracking(container);
  expect(trackResource('subscription', 'socket', null, dispose)).toBeNull();
  stop();
  stopLeftovers();

  expect(dispose).toHaveBeenCalledTimes(1);
});
