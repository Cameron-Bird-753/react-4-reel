import { cleanup, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labBus } from '../lab/bus';
import { labResources } from '../lab/resources';
import { labValues } from '../lab/values';
import { Counter } from '../lessons/__fixtures__/counter';
import { DemoLab } from './DemoLab';

// Captured before any session patches the globals, so the restore test can
// compare identities.
const originalSetTimeout = globalThis.setTimeout;
const originalAddEventListener = document.addEventListener;

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // The teardown is a microtask; wait until it restored the patched globals so
  // one test cannot leak a tracking session into the next.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  labBus.clear();
  labValues.clear();
  labResources.clear();
  vi.restoreAllMocks();
});

it('renders the demo inside a fresh child div of its own container', async () => {
  render(<DemoLab Demo={Counter} />);

  expect(await screen.findByText('Count: 0')).toBeTruthy();
  const canvas = document.querySelector('.demo-canvas');
  expect(canvas).not.toBeNull();
  const root = canvas?.querySelector('.demo-root');
  expect(root).not.toBeNull();
  expect(root?.textContent).toContain('Count: 0');
});

it('emits a commit from the Profiler above the demo', async () => {
  render(<DemoLab Demo={Counter} />);

  await screen.findByText('Count: 0');
  await waitFor(() =>
    expect(
      labBus.getEvents().some((event) => event.kind === 'commit' && event.phase === 'mount'),
    ).toBe(true),
  );
  expect(labBus.getEvents()[0]).toMatchObject({ kind: 'render', comp: 'Counter', instance: 1 });
});

it('keeps exactly one demo root when the app StrictMode remounts it by key', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

  const view = render(
    <React.StrictMode>
      <DemoLab key="first" Demo={Counter} />
    </React.StrictMode>,
  );
  await screen.findByText('Count: 0');

  view.rerender(
    <React.StrictMode>
      <DemoLab key="second" Demo={Counter} />
    </React.StrictMode>,
  );

  // The old root's teardown and the new root's start are queued in order;
  // waiting for the single root settles the queue. The bus check makes sure we
  // are looking at the second session and not a leftover first one.
  await waitFor(() => expect(document.querySelectorAll('.demo-root')).toHaveLength(1));
  await waitFor(() => expect(screen.getAllByText('Count: 0')).toHaveLength(1));
  await waitFor(() =>
    expect(labBus.getEvents().some((event) => event.kind === 'commit')).toBe(true),
  );
  expect(consoleError).not.toHaveBeenCalled();
});

it('restores the timer and listener functions after DemoLab unmounts', async () => {
  const view = render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(globalThis.setTimeout).not.toBe(originalSetTimeout);
  expect(document.addEventListener).not.toBe(originalAddEventListener);

  view.unmount();

  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  expect(document.addEventListener).toBe(originalAddEventListener);
  expect(labValues.getSnapshot().demoMounted).toBe(false);
});

it('tracks from mount until the root it owns has unmounted', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(labValues.getSnapshot().demoMounted).toBe(true);
  expect(labValues.getSnapshot().instances).toHaveLength(1);

  cleanup();

  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  expect(globalThis.setTimeout).toBe(originalSetTimeout);
});
