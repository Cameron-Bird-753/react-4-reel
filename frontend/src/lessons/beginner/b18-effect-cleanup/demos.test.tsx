// Demo tests for lesson b18 (docs/architecture/lesson-spec.md section 5): each
// variant runs in DemoLab, Good stops everything on Unmount, the interval and
// listener variants show a leak, and the late-update variant writes state after
// unmount (docs/architecture/engine-spec.md sections 8 and 9).
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { labBus } from '../../../lab/bus';
import type { Resource } from '../../../lab/resources';
import { labResources } from '../../../lab/resources';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b18Variants,
  goodClockVariant,
  lateUpdateVariant,
  noIntervalCleanupVariant,
  resizeListenersVariant,
} from './variants';

// Captured before any session patches the globals, so the teardown tests can
// compare identities.
const originalSetTimeout = globalThis.setTimeout;
const realSetInterval = globalThis.setInterval;
let intervalHandles: Array<ReturnType<typeof setInterval>> = [];

function aliveResources(): Resource[] {
  return labResources.getSnapshot().resources.filter((resource) => resource.alive);
}

function timelineLines(): string[] {
  return Array.from(
    document.querySelectorAll('.timeline-lines li'),
    (item) => item.textContent ?? '',
  );
}

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
  // Record every interval the demos start, so the leaky variants cannot keep
  // firing after a test has proved the leak (the fixture clocks do the same).
  intervalHandles = [];
  globalThis.setInterval = ((...args: Parameters<typeof realSetInterval>) => {
    const handle = realSetInterval(...args);
    intervalHandles.push(handle);
    return handle;
  }) as typeof setInterval;
});

afterEach(async () => {
  cleanup();
  // The teardown is a microtask; wait until it restored the patched globals.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  for (const handle of intervalHandles) {
    clearInterval(handle);
  }
  intervalHandles = [];
  globalThis.setInterval = realSetInterval;
  labBus.clear();
  labValues.clear();
  labResources.clear();
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

it('renders every b18 variant in DemoLab', async () => {
  for (const variant of b18Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByText(/Time: \d+ s/)).toBeTruthy();
    expect(screen.getByText(/Window width: \d+ px/)).toBeTruthy();

    view.unmount();
    await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  }
});

it('the Good variant leaves no alive resources after Unmount', async () => {
  render(<DemoLab Demo={goodClockVariant.Demo} controls={['mount']} />);
  await screen.findByText(/Time: 0 s/);
  await waitFor(() => expect(aliveResources().length).toBeGreaterThan(0));

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));

  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  await waitFor(() => expect(aliveResources()).toEqual([]));
});

it('the no-cleanup interval variant shows LEAK in the State & leaks panel', async () => {
  render(<DemoLab Demo={noIntervalCleanupVariant.Demo} controls={['mount']} />);
  await screen.findByText(/Time: 0 s/);

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));

  fireEvent.click(screen.getByRole('tab', { name: 'State & leaks' }));
  expect(await screen.findAllByText('LEAK: owner unmounted')).not.toHaveLength(0);
  expect(aliveResources().some((resource) => resource.type === 'interval')).toBe(true);
});

it('the resize-listener variant shows LEAK in the State & leaks panel', async () => {
  render(<DemoLab Demo={resizeListenersVariant.Demo} controls={['mount']} />);
  await screen.findByText(/Time: 0 s/);

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));

  fireEvent.click(screen.getByRole('tab', { name: 'State & leaks' }));
  expect(await screen.findAllByText('LEAK: owner unmounted')).not.toHaveLength(0);
  expect(aliveResources().some((resource) => resource.type === 'listener')).toBe(true);
});

it('the late-update variant sets state after the unmount line in the Timeline', async () => {
  // Keep the request in flight while the demo unmounts, then let it resolve.
  labSettings.set({ networkDelayMs: 300 });
  render(<DemoLab Demo={lateUpdateVariant.Demo} controls={['mount']} />);
  await screen.findByText(/Time: 0 s/);
  await waitFor(() =>
    expect(aliveResources().some((resource) => resource.type === 'request')).toBe(true),
  );

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));

  await waitFor(() => {
    const lines = timelineLines();
    const unmountLine = lines.findIndex((line) => line.startsWith('unmount Clock'));
    const lateLine = lines.findIndex(
      (line, index) => index > unmountLine && line.startsWith('setState Clock'),
    );
    expect(unmountLine).toBeGreaterThanOrEqual(0);
    expect(lateLine).toBeGreaterThan(unmountLine);
  });
});
