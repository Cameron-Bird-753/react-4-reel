// Demo tests for lesson b20 (docs/architecture/lesson-spec.md section 5 and
// lessons-m7-spec.md section b20 Tests): the Good app stops its clock on
// unmount, ends a search with the latest query and keeps each note with its
// product through a sort; the Bad app shows at least three of the six seeded
// bugs: the two cart counts disagree after two adds, the note moves to another
// row after a sort, and the clock sets state after the unmount event.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { labBus } from '../../../lab/bus';
import { labResources } from '../../../lab/resources';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { b20Variants, goodMiniShopVariant, sixSeededBugsVariant } from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork', 'step'] as const;

const realSetInterval = globalThis.setInterval;
// Record every interval the demos start, so the leaky Bad clock cannot keep
// firing after a test has proved the leak (the fixture clocks do the same).
let intervalHandles: Array<ReturnType<typeof setInterval>> = [];

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function typeSearch(value: string) {
  fireEvent.change(screen.getByLabelText('Search'), { target: { value } });
}

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
  labSettings.set({ networkDelayMs: 0 });
  intervalHandles = [];
  globalThis.setInterval = ((...args: Parameters<typeof realSetInterval>) => {
    const handle = realSetInterval(...args);
    intervalHandles.push(handle);
    return handle;
  }) as typeof setInterval;
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it before the next test.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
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

it('renders every b20 variant in DemoLab', async () => {
  for (const variant of b20Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    expect(await screen.findByRole('heading', { name: 'Mini shop' })).toBeDefined();
    expect(screen.getByLabelText('Search')).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good clock stops ticking after unmount', async () => {
  render(<DemoLab Demo={goodMiniShopVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });
  await waitMs(1100);

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));

  // Nothing may set state in the second after the demo is gone; the cleanup
  // cleared the only interval.
  const marker = labBus.getEvents().length;
  await waitMs(1200);
  const lateUpdates = labBus
    .getEvents()
    .slice(marker)
    .filter((event) => event.kind === 'set-state');
  expect(lateUpdates).toEqual([]);
});

it('the Good search ends with the results for the latest query', async () => {
  render(<DemoLab Demo={goodMiniShopVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });

  typeSearch('sho');
  typeSearch('shoe');

  // "shoe" answers after 100 ms and "sho" after 600 ms; the ignore flag drops
  // the older answer, so the shoe results stay.
  expect(await screen.findByText('Shoe rack', {}, { timeout: 3000 })).toBeTruthy();
  await waitMs(800);

  expect(screen.getByText('Shoe rack')).toBeDefined();
  expect(screen.queryByText('Shoe brush')).toBeNull();
  expect(screen.getByLabelText('Search')).toHaveProperty('value', 'shoe');
});

it('the Good notes stay with their product through a sort', async () => {
  render(<DemoLab Demo={goodMiniShopVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });

  fireEvent.change(screen.getByLabelText('Note for Tea Tin'), {
    target: { value: 'gift wrap' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Sort by price' }));

  expect(screen.getByLabelText('Note for Tea Tin')).toHaveProperty('value', 'gift wrap');
});

it('the Bad cart counts disagree after two adds', async () => {
  render(<DemoLab Demo={sixSeededBugsVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });

  fireEvent.click(screen.getByText('Add Dawn Watch to cart'));
  fireEvent.click(screen.getByText('Add Dawn Watch to cart'));

  expect(screen.getByText('Header cart: 0 items')).toBeDefined();
  expect(screen.getByText('Cart panel: 2 items')).toBeDefined();
});

it('the Bad note moves to another row after a sort', async () => {
  render(<DemoLab Demo={sixSeededBugsVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });

  fireEvent.change(screen.getByLabelText('Note for Tea Tin'), {
    target: { value: 'gift wrap' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Sort by price' }));

  // The input stayed at the last position, which is now the Dawn Watch row.
  expect(screen.getByLabelText('Note for Tea Tin')).toHaveProperty('value', '');
  expect(screen.getByLabelText('Note for Dawn Watch')).toHaveProperty('value', 'gift wrap');
});

it('the Bad clock sets state after the unmount event', async () => {
  render(<DemoLab Demo={sixSeededBugsVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });
  await waitMs(1100);

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));

  const marker = labBus.getEvents().length;
  await waitMs(1500);
  const lateTicks = labBus
    .getEvents()
    .slice(marker)
    .filter((event) => event.kind === 'set-state' && event.comp === 'Header');
  expect(lateTicks.length).toBeGreaterThan(0);
});

it('the Slow network slider delays the search answers', async () => {
  labSettings.set({ networkDelayMs: 500 });
  render(<DemoLab Demo={goodMiniShopVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Mini shop' });

  const startedAt = performance.now();
  typeSearch('shoe');
  expect(await screen.findByText('Shoe rack', {}, { timeout: 3000 })).toBeTruthy();
  expect(performance.now() - startedAt).toBeGreaterThan(550);
});
