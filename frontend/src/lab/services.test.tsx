import { cleanup, render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useEffect } from '@lab/react';
import { labBus } from './bus';
import { traceComponent } from './jsx-runtime';
import { labResources, startTracking } from './resources';
import type { Resource } from './resources';
import { fakeApi, fakeSocket, socketAuthors } from './services';
import type { SocketMessage } from './services';
import { labSettings } from './settings';
import { labValues } from './values';

const fixtures = {
  '/products': [
    { id: 1, name: 'Mug' },
    { id: 2, name: 'Notebook' },
  ],
};

let apiPromise: Promise<unknown> | null = null;
let unsubscribeSocket: (() => void) | null = null;

function ApiEffect() {
  useEffect(() => {
    apiPromise = fakeApi('/products', { delayMs: 100 }, fixtures);
    apiPromise.catch(() => {});
  }, []);

  return <p>api probe</p>;
}

function SocketEffect() {
  useEffect(() => {
    const socket = fakeSocket('general', { intervalMs: 100 });
    unsubscribeSocket = socket.subscribe(() => {});
    return () => {
      if (unsubscribeSocket !== null) {
        unsubscribeSocket();
      }
    };
  }, []);

  return <p>socket probe</p>;
}

const TracedApi = traceComponent(ApiEffect);
const TracedSocket = traceComponent(SocketEffect);

const resources = (): Resource[] => labResources.getSnapshot().resources;

let container: HTMLElement;
let stopTracking: (() => void) | null = null;

beforeEach(() => {
  vi.useFakeTimers();
  labBus.clear();
  labValues.clear();
  labResources.clear();
  labSettings.set({ networkDelayMs: 600 });
  apiPromise = null;
  unsubscribeSocket = null;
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
  vi.useRealTimers();
});

function startSession(): void {
  stopTracking = startTracking(container);
}

// DemoLab's shape: a fresh child div inside the tracked container holds the
// React root (engine-spec section 8).
function renderDemo(element: ReactElement) {
  const demo = document.createElement('div');
  container.append(demo);
  return render(element, { container: demo });
}

it('resolves the fixture after an explicit delay', async () => {
  const promise = fakeApi('/products', { delayMs: 500 }, fixtures);
  let settled = false;
  promise.then(() => {
    settled = true;
  });

  await vi.advanceTimersByTimeAsync(499);
  expect(settled).toBe(false);

  await vi.advanceTimersByTimeAsync(1);
  await expect(promise).resolves.toEqual(fixtures['/products']);
});

it('uses the settings delay when no delay is given', async () => {
  labSettings.set({ networkDelayMs: 250 });
  const promise = fakeApi('/products', {}, fixtures);
  let settled = false;
  promise.then(() => {
    settled = true;
  });

  await vi.advanceTimersByTimeAsync(249);
  expect(settled).toBe(false);

  await vi.advanceTimersByTimeAsync(1);
  await expect(promise).resolves.toEqual(fixtures['/products']);
});

it('rejects with "Request failed" when the injected random is below failRate', async () => {
  const random = vi.fn(() => 0.2);
  const promise = fakeApi('/products', { delayMs: 100, failRate: 0.5, random }, fixtures);
  const assertion = expect(promise).rejects.toThrow('Request failed: /products');

  await vi.advanceTimersByTimeAsync(100);
  await assertion;
  expect(random).toHaveBeenCalledTimes(1);
});

it('resolves when the injected random is at or above failRate', async () => {
  const promise = fakeApi(
    '/products',
    { delayMs: 100, failRate: 0.5, random: () => 0.5 },
    fixtures,
  );

  await vi.advanceTimersByTimeAsync(100);
  await expect(promise).resolves.toEqual(fixtures['/products']);
});

it('rejects with an AbortError and stops its timer when aborted', async () => {
  const controller = new AbortController();
  const promise = fakeApi('/products', { delayMs: 1000, signal: controller.signal }, fixtures);
  const assertion = expect(promise).rejects.toMatchObject({ name: 'AbortError' });

  controller.abort();

  await assertion;
  expect(vi.getTimerCount()).toBe(0);
});

it('tracks fakeApi as a request while pending and stops the record on resolve', async () => {
  startSession();
  renderDemo(<TracedApi />);

  const [record] = resources();
  expect(record).toMatchObject({
    type: 'request',
    label: 'request /products',
    owner: { comp: 'ApiEffect', instance: 1 },
    alive: true,
  });
  // The service's own delay timer is not a demo resource.
  expect(resources().filter((resource) => resource.type === 'timeout')).toEqual([]);

  await vi.advanceTimersByTimeAsync(100);
  expect(resources()[0]).toMatchObject({ id: record.id, alive: false });
});

it('delivers socket messages to every subscriber until it unsubscribes', async () => {
  const socket = fakeSocket('general', { intervalMs: 100 });
  const first: SocketMessage[] = [];
  const second: SocketMessage[] = [];
  const unsubscribeFirst = socket.subscribe((message) => first.push(message));
  const unsubscribeSecond = socket.subscribe((message) => second.push(message));

  await vi.advanceTimersByTimeAsync(100);
  expect(first).toHaveLength(1);
  expect(second).toHaveLength(1);

  unsubscribeFirst();
  await vi.advanceTimersByTimeAsync(200);
  expect(first).toHaveLength(1);
  expect(second).toHaveLength(3);

  unsubscribeSecond();
  await vi.advanceTimersByTimeAsync(200);
  expect(second).toHaveLength(3);
});

it('uses invented role names as message authors', async () => {
  const socket = fakeSocket('general', { intervalMs: 100 });
  const messages: SocketMessage[] = [];
  const unsubscribe = socket.subscribe((message) => messages.push(message));

  await vi.advanceTimersByTimeAsync(500);
  unsubscribe();

  expect(messages.length).toBeGreaterThan(0);
  const authors: readonly string[] = socketAuthors;
  for (const message of messages) {
    expect(authors).toContain(message.author);
    expect(message.room).toBe('general');
  }
});

it('tracks a subscription until it is unsubscribed', async () => {
  startSession();
  renderDemo(<TracedSocket />);

  const [record] = resources();
  expect(record).toMatchObject({
    type: 'subscription',
    label: 'socket room general',
    owner: { comp: 'SocketEffect', instance: 1 },
    alive: true,
  });

  await vi.advanceTimersByTimeAsync(100);
  expect(resources()[0].alive).toBe(true);

  unsubscribeSocket?.();
  expect(resources()[0]).toMatchObject({ id: record.id, alive: false });
});
