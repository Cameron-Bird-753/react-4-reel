// Demo tests for lesson b08 (docs/architecture/lesson-spec.md section 5): the
// Good discount changes the card and the cart total together; the Bad card that
// mutates its prop shows 9.00 only after an unrelated re-render while the total
// stays 10.00; the Bad JSON fixture turns the total into "01212". No demo throws,
// so the tests need no console.error spy.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b08Variants,
  goodProductListVariant,
  mutatesPropVariant,
  stringPriceVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b08 variant in DemoLab', async () => {
  for (const variant of b08Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good discount changes the card and the cart total to 9.00', async () => {
  render(<DemoLab Demo={goodProductListVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Products and a cart total' });

  expect(screen.getByText('Desk lamp price: 10.00')).toBeDefined();
  expect(screen.getByText('Cart total: 10.00')).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Apply 10% discount to Desk lamp' }));

  expect(screen.getByText('Desk lamp price: 9.00')).toBeDefined();
  expect(screen.getByText('Cart total: 9.00')).toBeDefined();
});

it('the mutating card shows 9.00 only after the unrelated re-render, while the total stays 10.00', async () => {
  render(<DemoLab Demo={mutatesPropVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'A card that writes on its prop' });

  fireEvent.click(screen.getByRole('button', { name: 'Apply 10% discount to Desk lamp' }));

  // The click changed the object but not any state, so nothing has re-rendered.
  expect(screen.getByText('Desk lamp price: 10.00')).toBeDefined();

  // An unrelated toggle re-renders the parent; the mutated prop now shows.
  fireEvent.click(screen.getByRole('button', { name: 'Show delivery note' }));

  expect(screen.getByText('Desk lamp price: 9.00')).toBeDefined();
  expect(screen.getByText('Cart total: 10.00')).toBeDefined();
});

it('the string prices make the cart total show 01212', async () => {
  render(<DemoLab Demo={stringPriceVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'A price that is a string' });

  expect(screen.getByText('Cable price: 12')).toBeDefined();
  expect(screen.getByText('Adapter price: 12')).toBeDefined();
  expect(screen.getByText('Cart total: 01212')).toBeDefined();
});
