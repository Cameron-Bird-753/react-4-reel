// Demo tests for lesson b19 (docs/architecture/lesson-spec.md section 5 and
// lessons-m7-spec.md section b19 Tests, with fixed delays): both Good variants
// end with the results for "shoe"; the Bad last-response-wins variant shows
// the "sho" results under "shoe"; the no-loading-error variant shows no error
// text after a forced failure; the set-after-unmount variant emits a set-state
// event after its unmount event on the bus.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { labBus } from '../../../lab/bus';
import { labResources } from '../../../lab/resources';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b19Variants,
  goodAbortVariant,
  goodIgnoreVariant,
  lastResponseWinsVariant,
  noLoadingErrorVariant,
  setAfterUnmountVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork'] as const;

function chooseDelays(value = 'first-slower') {
  fireEvent.change(screen.getByLabelText('Delays'), { target: { value } });
}

function typeSearch(value: string) {
  fireEvent.change(screen.getByLabelText('Search'), { target: { value } });
}

// Wait past a known fixed delay: the tests only use the fixed delay modes, so
// this is not a guess about a random network.
function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function requestIsAlive(): boolean {
  return labResources
    .getSnapshot()
    .resources.some((resource) => resource.type === 'request' && resource.alive);
}

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
  // Remove the slow-network slider's default wait; the fixed delay modes use
  // it as a base, so the tests get the exact 600 ms / 100 ms race.
  labSettings.set({ networkDelayMs: 0 });
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it before the next test.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labBus.clear();
  labValues.clear();
  labResources.clear();
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

it('renders every b19 variant in DemoLab', async () => {
  for (const variant of b19Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { name: 'Shop search' })).toBeDefined();
    expect(screen.getByLabelText('Search')).toBeDefined();
    expect(screen.getByLabelText('Delays')).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('both Good variants end with the shoe results and drop the late sho answer', async () => {
  for (const variant of [goodIgnoreVariant, goodAbortVariant]) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);
    await screen.findByRole('heading', { name: 'Shop search' });
    chooseDelays('first-slower');

    typeSearch('sho');
    typeSearch('shoe');

    // The shoe answer arrives first (100 ms); the sho answer arrives later
    // (600 ms) and must be ignored or aborted.
    expect(await screen.findByText('Shoe rack', {}, { timeout: 3000 })).toBeTruthy();
    await waitMs(800);

    expect(screen.getByText('Shoe rack')).toBeDefined();
    expect(screen.queryByText('Shoe brush')).toBeNull();
    expect(screen.getByLabelText('Search')).toHaveProperty('value', 'shoe');

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the last-response-wins variant shows the sho results under the query shoe', async () => {
  render(<DemoLab Demo={lastResponseWinsVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop search' });
  chooseDelays('first-slower');

  typeSearch('sho');
  typeSearch('shoe');

  // The slow answer for the older query overwrites the newer results.
  expect(await screen.findByText('Shoe brush', {}, { timeout: 3000 })).toBeTruthy();
  expect(screen.getByText('Shoe horn')).toBeDefined();
  expect(screen.getByLabelText('Search')).toHaveProperty('value', 'shoe');
  expect(screen.getByText('Results for "shoe"')).toBeDefined();
  expect(screen.queryByText('Shoe rack')).toBeNull();
});

it('the no-loading-error variant shows no error text after the failure', async () => {
  render(<DemoLab Demo={noLoadingErrorVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop search' });
  chooseDelays('first-slower');
  fireEvent.click(screen.getByLabelText('Fail the request'));

  typeSearch('shoe');
  await waitFor(() => expect(requestIsAlive()).toBe(true));
  await waitFor(() => expect(requestIsAlive()).toBe(false), { timeout: 3000 });

  expect(screen.queryByText(/Search failed/)).toBeNull();
  expect(screen.queryByText('Loading…')).toBeNull();
  expect(screen.queryByText('Shoe rack')).toBeNull();
});

it('the set-after-unmount variant sets state after the unmount event', async () => {
  render(<DemoLab Demo={setAfterUnmountVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop search' });
  chooseDelays('first-slower');

  typeSearch('shoe');
  await waitFor(() => expect(requestIsAlive()).toBe(true));

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));

  await waitFor(
    () => {
      const events = labBus.getEvents();
      const unmountIndex = events.findIndex(
        (event) => event.kind === 'unmount' && event.comp === 'ShopSearch',
      );
      const lateIndex = events.findIndex(
        (event, index) =>
          index > unmountIndex &&
          event.kind === 'set-state' &&
          event.comp === 'ShopSearch',
      );
      expect(unmountIndex).toBeGreaterThanOrEqual(0);
      expect(lateIndex).toBeGreaterThan(unmountIndex);
    },
    { timeout: 3000 },
  );
});
