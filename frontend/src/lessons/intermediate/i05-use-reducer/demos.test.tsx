// Demo tests for lesson i05 (docs/architecture/lessons-m13-spec.md section i05
// Tests): the Good checkout never shows two status lines at once as it moves
// from ready to submitting to error to done; the boolean-soup variant shows
// "Loading…" and the error text together after a retry; the mutating-reducer
// variant keeps Clicks: 0 after a dispatch, because React sees the same object
// and skips the re-render.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import {
  booleanSoupVariant,
  goodCheckoutVariant,
  mutatingReducerVariant,
} from './variants';

afterEach(cleanup);

// The Good demo's single status line; a test error would be a second one.
function statusText(): string {
  return screen.getByRole('status').textContent ?? '';
}

it('the Good checkout shows exactly one status value at every step', async () => {
  const user = userEvent.setup();
  render(<goodCheckoutVariant.Demo />);

  expect(statusText()).toBe('Ready to place your order.');
  expect(screen.getAllByRole('status')).toHaveLength(1);

  // The fixture control makes the first attempt fail, so the error state shows.
  await user.click(screen.getByRole('checkbox', { name: 'Fail the next attempt' }));
  await user.click(screen.getByRole('button', { name: 'Place order' }));

  expect(statusText()).toBe('Submitting your order…');
  expect(screen.getAllByRole('status')).toHaveLength(1);
  expect(screen.queryByText(/could not confirm the order/)).toBeNull();

  expect(await screen.findByText(/The shop could not confirm the order/)).toBeDefined();
  expect(statusText()).toContain('The shop could not confirm the order');
  expect(screen.getAllByRole('status')).toHaveLength(1);
  expect(screen.queryByText('Submitting your order…')).toBeNull();

  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(statusText()).toBe('Submitting your order…');
  expect(screen.getAllByRole('status')).toHaveLength(1);

  expect(await screen.findByText('Order placed: order-1042')).toBeDefined();
  expect(statusText()).toBe('Order placed: order-1042');
  expect(screen.getAllByRole('status')).toHaveLength(1);
  expect(screen.queryByText(/could not confirm the order/)).toBeNull();
});

it('the boolean-soup checkout shows Loading and Error together after a retry', async () => {
  const user = userEvent.setup();
  render(<booleanSoupVariant.Demo />);

  await user.click(screen.getByRole('button', { name: 'Place order' }));
  expect(screen.getByText('Loading…')).toBeDefined();

  expect(
    await screen.findByText('Error: the shop could not confirm the order.'),
  ).toBeDefined();
  expect(screen.queryByText('Loading…')).toBeNull();
  expect(screen.getAllByRole('status')).toHaveLength(1);

  // The retry sets loading true again but leaves the error flag true.
  await user.click(screen.getByRole('button', { name: 'Try again' }));

  expect(screen.getByText('Loading…')).toBeDefined();
  expect(screen.getByText('Error: the shop could not confirm the order.')).toBeDefined();
  expect(screen.getAllByRole('status')).toHaveLength(2);
});

it('the mutating-reducer demo shows no change after a dispatch', () => {
  render(<mutatingReducerVariant.Demo />);

  expect(screen.getByText('Clicks: 0')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));

  // The reducer returned the same object, so React skipped the re-render.
  expect(screen.getByText('Clicks: 0')).toBeDefined();
});
