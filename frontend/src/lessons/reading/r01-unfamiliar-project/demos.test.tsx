// Demo tests for lesson r01 (docs/architecture/lessons-m8-spec.md section r01
// Tests): the Good tour finds the Cart badge through the tree and ends at
// src/cart/CartContext.tsx; the Bad tour stops at the first text match in name
// order, which is the unused old component, not the file the app renders.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { goodProjectTourVariant, guessAndGrepVariant, r01Variants } from './variants';

const BADGE_FILE = 'src/cart/CartContext.tsx';
const UNUSED_FILE = 'src/archive/OldCartWidget.tsx';

function findCartBadge() {
  fireEvent.change(screen.getByLabelText('What is on screen'), {
    target: { value: 'cart-badge' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Find the file' }));
}

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r01 variant in DemoLab', async () => {
  for (const variant of r01Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(await screen.findByRole('heading', { name: 'Shop project tour' })).toBeDefined();
    expect(screen.getByLabelText('What is on screen')).toBeDefined();
    expect(screen.getByRole('region', { name: 'File viewer' })).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good tour ends at CartContext.tsx and the CartBadge component', async () => {
  render(<DemoLab Demo={goodProjectTourVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Shop project tour' });

  findCartBadge();

  const viewer = screen.getByRole('region', { name: 'File viewer' });
  expect(within(viewer).getByText(BADGE_FILE)).toBeDefined();
  expect(within(viewer).getByText(/export function CartBadge/)).toBeDefined();

  // The reader can check the path that led there.
  const found = screen.getByRole('region', { name: 'How it was found' });
  expect(within(found).getByText(/src\/routes\.tsx renders the header/)).toBeDefined();
});

it('the Bad tour ends at the unused old component', async () => {
  render(<DemoLab Demo={guessAndGrepVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Shop project tour' });

  findCartBadge();

  const viewer = screen.getByRole('region', { name: 'File viewer' });
  expect(within(viewer).getByText(UNUSED_FILE)).toBeDefined();
  expect(within(viewer).getByText(/export function OldCartWidget/)).toBeDefined();

  const stopped = screen.getByRole('region', { name: 'What the search stopped at' });
  expect(within(stopped).getByText(/unused old component/)).toBeDefined();
  expect(within(stopped).getByText('src/cart/CartContext.test.tsx')).toBeDefined();
});
