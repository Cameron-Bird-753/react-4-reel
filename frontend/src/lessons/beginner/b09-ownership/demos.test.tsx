// Demo tests for lesson b09 (docs/architecture/lesson-spec.md section 5): the
// Good cart has one owner, so Header and CartPanel agree after two adds; the
// Bad two counts keep their own copies and disagree; the Bad child pushes into
// the parent's array, so the count stays old until an unrelated render. No demo
// throws, so the tests need no console.error spy.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b09Variants,
  childPushesParentArrayVariant,
  goodCartVariant,
  twoCartCountsVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b09 variant in DemoLab', async () => {
  for (const variant of b09Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount', 'strict']} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good cart has one owner, so the header and the panel agree after two adds', async () => {
  render(<DemoLab Demo={goodCartVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'One cart, one owner' });

  expect(screen.getByText('Cart: 0 items')).toBeDefined();
  expect(screen.getByText('Cart panel: 0 items')).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Add Desk lamp' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add Notebook' }));

  expect(screen.getByText('Cart: 2 items')).toBeDefined();
  expect(screen.getByText('Cart panel: 2 items')).toBeDefined();
  expect(within(screen.getByRole('list', { name: 'Cart items' })).getAllByRole('listitem')).toHaveLength(
    2,
  );
});

it('the two cart counts disagree: header 0 items and panel 2 items after two adds', async () => {
  render(<DemoLab Demo={twoCartCountsVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Two cart counts' });

  fireEvent.click(screen.getByRole('button', { name: 'Add Desk lamp' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add Notebook' }));

  expect(screen.getByText('Header: 0 items')).toBeDefined();
  expect(screen.getByText('Cart panel: 2 items')).toBeDefined();
});

it('the child pushes into the parent array and the count stays old until an unrelated render', async () => {
  render(<DemoLab Demo={childPushesParentArrayVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: "A child pushes into the parent's array" });

  fireEvent.click(screen.getByRole('button', { name: 'Add Desk lamp' }));

  // The push changed the array, but no state setter ran, so nothing re-rendered.
  expect(screen.getByText('Cart: 0 items')).toBeDefined();

  // An unrelated state change re-renders the parent and reveals the push.
  fireEvent.click(screen.getByRole('button', { name: 'Show delivery note' }));

  expect(screen.getByText('Cart: 1 item')).toBeDefined();
});
