// Demo tests for lesson b03 (docs/architecture/lesson-spec.md section 5): the
// Good variant shows only the in-stock items and prints the raised price,
// because its label maker reads the price at call time; the stale-closure Bad
// variant prints the old price even though the price on the object changed.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { b03Variants, goodPriceTagsVariant, staleClosureVariant } from './variants';

const START_LABELS = 'Click "Show labels" to build the label lines.';
const START_PRINT = 'Click "Raise price, then print" to print a label.';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b03 variant in DemoLab', async () => {
  for (const variant of b03Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByText(START_LABELS)).toBeTruthy();
    expect(screen.getByText(START_PRINT)).toBeTruthy();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good variant lists only the in-stock items with their prices', async () => {
  render(<DemoLab Demo={goodPriceTagsVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_LABELS);

  fireEvent.click(screen.getByRole('button', { name: 'Show labels' }));

  const text = screen.getByText(/Camp lamp: 24 coins/).textContent ?? '';
  expect(text).toContain('Camp lamp: 24 coins');
  expect(text).toContain('Trail map: 9 coins');
  expect(text).toContain('Climbing rope: 31 coins');
  expect(text).not.toContain('River mug');
});

it('the Good variant prints the new price after the raise', async () => {
  render(<DemoLab Demo={goodPriceTagsVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_PRINT);

  fireEvent.click(screen.getByRole('button', { name: 'Raise price, then print' }));

  const text = screen.getByText(/price now:/).textContent ?? '';
  expect(text).toContain('label: River mug: 17 coins');
  expect(text).toContain('price now: 17');
});

it('the Bad variant prints the old price after the raise', async () => {
  render(<DemoLab Demo={staleClosureVariant.Demo} controls={['mount']} />);
  await screen.findByText(START_PRINT);

  fireEvent.click(screen.getByRole('button', { name: 'Raise price, then print' }));

  const text = screen.getByText(/price now:/).textContent ?? '';
  expect(text).toContain('label: River mug: 12 coins');
  expect(text).toContain('price now: 17');
});
