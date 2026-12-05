// Demo tests for lesson b06 (docs/architecture/lesson-spec.md section 5): the
// Good order totals the added products; the typo variant shows the error box
// and keeps the page working; the stale-price-list variant keeps the first
// answer and logs the order. The demos write console.log lines on purpose, so
// every test silences the Console and restores it afterwards.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labSettings } from '../../../lab/settings';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b06Variants,
  goodOrderTotalVariant,
  stalePriceListVariant,
  typoCrashesAddVariant,
} from './variants';

beforeEach(() => {
  // The demos log every click on purpose; keep the test output quiet.
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('renders every b06 variant in DemoLab', async () => {
  for (const variant of b06Variants) {
    const view = render(
      <DemoLab Demo={variant.Demo} controls={['mount', 'slowNetwork']} />,
    );

    expect(await screen.findByRole('heading', { name: 'Order total' })).toBeTruthy();
    expect(screen.getByLabelText('On-screen log')).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good order totals Tea, Bread and Jam at 9.00', async () => {
  render(<DemoLab Demo={goodOrderTotalVariant.Demo} controls={['mount', 'slowNetwork']} />);
  await screen.findByRole('heading', { name: 'Order total' });

  fireEvent.click(screen.getByRole('button', { name: 'Add Tea' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add Bread' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add Jam' }));

  expect(screen.getByText('Total: 9.00')).toBeDefined();
  expect(screen.getByText('Order: Tea, Bread, Jam')).toBeDefined();
});

it('the typo variant shows the Console error box and the page keeps working', async () => {
  render(<DemoLab Demo={typoCrashesAddVariant.Demo} controls={['mount', 'slowNetwork']} />);
  await screen.findByRole('heading', { name: 'Order total' });

  fireEvent.click(screen.getByRole('button', { name: 'Add Jam' }));

  const box = await screen.findByRole('alert');
  expect(box.textContent).toContain('What the Console shows');
  expect(box.textContent).toContain('undefined');

  // The page did not crash: a working Add button still updates the order.
  fireEvent.click(screen.getByRole('button', { name: 'Add Tea' }));
  expect(screen.getByText('Total: 3.00')).toBeDefined();
});

it('the stale variant ignores the second answer and logs the order', async () => {
  const previousDelay = labSettings.get().networkDelayMs;
  labSettings.set({ networkDelayMs: 25 });

  try {
    render(<DemoLab Demo={stalePriceListVariant.Demo} controls={['mount', 'slowNetwork']} />);
    await screen.findByRole('heading', { name: 'Order total' });

    fireEvent.click(screen.getByRole('button', { name: 'Load prices' }));
    fireEvent.click(screen.getByRole('button', { name: 'Load prices' }));

    expect(
      await screen.findByText(/Load prices #2: arrived .*ignored because a list is already loaded/),
    ).toBeTruthy();
    expect(screen.getByLabelText('Prices status').textContent).toContain('load #1');
  } finally {
    labSettings.set({ networkDelayMs: previousDelay });
  }
});
