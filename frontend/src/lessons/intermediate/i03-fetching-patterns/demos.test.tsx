// Demo tests for lesson i03 (docs/architecture/lessons-m13-spec.md section i03
// Tests): the Good cache serves three readers with one request and retries a
// failed attempt, and the fetch-per-component variant sends one request per
// part. Fixed delays and fixed fail sequences keep the run deterministic.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  fetchPerComponentVariant,
  goodCatalogueVariant,
  i03Variants,
  noRetryNoErrorVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork'] as const;

beforeEach(() => {
  // The demos add their own fixed extra delays; remove the slow-network
  // slider's default wait so those delays are the whole wait.
  labSettings.set({ networkDelayMs: 0 });
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

function chooseLoad(value: string) {
  fireEvent.change(screen.getByLabelText('Next load'), { target: { value } });
}

it('renders every i03 variant in DemoLab', async () => {
  for (const variant of i03Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good cache serves three readers with one request', async () => {
  render(<DemoLab Demo={goodCatalogueVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop catalogue' });

  expect(await screen.findByText('Trowel ($9)', {}, { timeout: 3000 })).toBeDefined();
  // All three readers show the same page, and only one request was sent.
  expect(screen.getByText('Featured: Trowel, Gloves')).toBeDefined();
  expect(screen.getByText('3 products, $45 in total')).toBeDefined();
  expect(screen.getByText('Requests: 1')).toBeDefined();
  expect(screen.queryByText('Loading catalogue…')).toBeNull();
});

it('the Good cache retries a failed attempt and ends with the data', async () => {
  render(<DemoLab Demo={goodCatalogueVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop catalogue' });
  await screen.findByText('Trowel ($9)', {}, { timeout: 3000 });

  // A fixed sequence: the first attempt fails, the retry succeeds.
  chooseLoad('fail-once');

  expect(await screen.findByText('Trowel ($9)', {}, { timeout: 3000 })).toBeDefined();
  expect(screen.getByText('Requests: 2')).toBeDefined();
  expect(screen.queryByText(/Could not load the catalogue/)).toBeNull();
});

it('the Good cache shows an error state after every attempt fails', async () => {
  render(<DemoLab Demo={goodCatalogueVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop catalogue' });
  await screen.findByText('Trowel ($9)', {}, { timeout: 3000 });

  chooseLoad('fail-always');

  expect(
    await screen.findByText(/Could not load the catalogue/, {}, { timeout: 3000 }),
  ).toBeDefined();
  // Three attempts before the error state, and no retry after the last one.
  expect(screen.getByText('Requests: 3')).toBeDefined();
});

it('the fetch-per-component variant sends one request per part', async () => {
  render(<DemoLab Demo={fetchPerComponentVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop catalogue (every part fetches)' });

  // Three loading lines start with the three requests.
  expect(screen.getByText('Loading products…')).toBeDefined();
  expect(screen.getByText('Loading featured products…')).toBeDefined();
  expect(screen.getByText('Loading the summary…')).toBeDefined();

  expect(await screen.findByText('Requests: 3')).toBeDefined();

  // The parts fill in at different times; the slowest one arrives last.
  expect(await screen.findByText('Trowel ($9)', {}, { timeout: 3000 })).toBeDefined();
  expect(await screen.findByText('Featured: Trowel, Gloves', {}, { timeout: 3000 })).toBeDefined();
  expect(
    await screen.findByText('3 products, $45 in total', {}, { timeout: 3000 }),
  ).toBeDefined();
});

it('the no-retry variant leaves the list empty with no error text', async () => {
  render(<DemoLab Demo={noRetryNoErrorVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Shop catalogue (no retry, no error)' });

  // The one request fails after a known delay; nothing replaces the empty list.
  expect(await screen.findByText('Requests: 1')).toBeDefined();
  await new Promise((resolve) => {
    setTimeout(resolve, 400);
  });

  expect(screen.getByText('The catalogue is empty.')).toBeDefined();
  // No error state and no loading state: the failure is invisible.
  expect(screen.queryByText(/could not be loaded/i)).toBeNull();
  expect(screen.queryByText('Loading catalogue…')).toBeNull();
  // No retry: the request that failed is never sent again.
  expect(screen.getByText('Requests: 1')).toBeDefined();
});
