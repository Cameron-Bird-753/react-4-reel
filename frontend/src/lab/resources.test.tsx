import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { useEffect } from '@lab/react';
import type { TraceEvent } from './bus';
import { labBus } from './bus';
import { traceComponent } from './jsx-runtime';
import { labResources, startTracking } from './resources';
import type { Resource } from './resources';
import type { ResourceType } from './bus';
import { labValues } from './values';

type TimerHandle = ReturnType<typeof setInterval>;

let intervalHandle: TimerHandle | null = null;
let timeoutFired = false;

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

const TracedInterval = traceComponent(IntervalEffect);
const TracedLeakyInterval = traceComponent(IntervalWithoutCleanup);
const TracedTimeout = traceComponent(TimeoutEffect);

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

it('records an interval started in a traced effect with its owner', () => {
  startSession();

  render(<TracedInterval />, { container });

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
  render(<TracedInterval />, { container });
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

  render(<TracedTimeout />, { container });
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

  firstContainer.remove();
  secondContainer.remove();
});

it('is not a leak while the owner is mounted but is one after it unmounts', async () => {
  startSession();

  const view = render(<TracedLeakyInterval />, { container });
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
