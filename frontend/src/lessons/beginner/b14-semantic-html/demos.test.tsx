// Demo tests for lesson b14 (docs/architecture/lesson-spec.md section 5 and
// lessons-m7-spec.md section b14 Tests): the Good controls have the button role,
// Tab reaches the button and Enter and Space add; the div with onClick has no
// button role and Tab skips it; the tabIndex half fix adds on Enter but not on
// Space; the anchor without an href is not reachable by Tab. The keyboard
// checks render the demo component directly so the demo's own tab order is the
// only one in play.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b14Variants,
  divOnClickVariant,
  goodAddToCartVariant,
  linkWithoutHrefVariant,
  tabIndexHalfFixVariant,
} from './variants';

const CONTROLS = ['mount'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b14 variant in DemoLab', async () => {
  for (const variant of b14Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good controls have the button role and labels, and Enter and Space add', async () => {
  const user = userEvent.setup();
  render(<goodAddToCartVariant.Demo />);

  const button = screen.getByRole('button', { name: 'Add to cart: Dawn Watch' });
  expect(button.tagName).toBe('BUTTON');
  expect(screen.getByRole('spinbutton', { name: 'Dawn Watch quantity' })).toBeDefined();
  const detailsLinks = screen.getAllByRole('link', { name: 'Details' });
  expect(detailsLinks).toHaveLength(2);
  expect(detailsLinks[0].getAttribute('href')).toBe('#/field-guide');

  const cart = screen.getByText('Cart: 0 items');
  expect(cart.getAttribute('aria-live')).toBe('polite');

  // The quantity input comes first in the demo, so the second Tab reaches the button.
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(button);

  await user.keyboard('{Enter}');
  await user.keyboard(' ');
  expect(screen.getByText('Cart: 2 items')).toBeDefined();
});

it('the div-onclick variant has no button role and Tab skips it', async () => {
  const user = userEvent.setup();
  render(<divOnClickVariant.Demo />);

  const div = screen.getByText('Add to cart');
  expect(screen.queryByRole('button', { name: 'Add to cart' })).toBeNull();

  // The mouse still works, which is what makes the bug easy to miss.
  await user.click(div);
  expect(screen.getByText('Cart: 1 items')).toBeDefined();

  screen.getByRole('link', { name: 'Details' }).focus();
  await user.tab();
  // Focus skips the div and lands on the next real control.
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'View cart' }));
  expect(document.activeElement).not.toBe(div);
});

it('the tabindex half-fix adds on Enter but not on Space', async () => {
  const user = userEvent.setup();
  render(<tabIndexHalfFixVariant.Demo />);

  const div = screen.getByText('Add to cart');
  expect(screen.queryByRole('button')).toBeNull();

  await user.tab();
  expect(document.activeElement).toBe(div);

  await user.keyboard('{Enter}');
  expect(screen.getByText('Cart: 1 items')).toBeDefined();

  await user.keyboard(' ');
  // Space is not handled: the count stays at one.
  expect(screen.getByText('Cart: 1 items')).toBeDefined();
});

it('the link-without-href variant is not focusable by Tab', async () => {
  const user = userEvent.setup();
  render(<linkWithoutHrefVariant.Demo />);

  const anchor = screen.getByText('Add to cart');
  expect(anchor.tagName).toBe('A');
  expect(anchor.getAttribute('href')).toBeNull();
  expect(screen.queryByRole('link', { name: 'Add to cart' })).toBeNull();

  await user.tab();
  expect(document.activeElement).not.toBe(anchor);
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'View cart' }));
});
