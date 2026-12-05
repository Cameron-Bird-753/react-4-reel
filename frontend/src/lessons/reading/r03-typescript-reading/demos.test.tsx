// Demo tests for lesson r03 (docs/architecture/lessons-m8-spec.md section r03
// Tests): the Good typed order handles the missing customer with a message and
// fills it from the typed input event; the Bad types-that-lie panel shows its
// error boundary message without taking the page down. React logs the caught
// render error, so the test silences console.error and restores it afterwards.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import { goodTypedOrderVariant, r03Variants, typesThatLieVariant } from './variants';

beforeEach(() => {
  // React 19 reports a render error caught by a boundary with console.error;
  // the Bad demo shows its own box, so keep the test output quiet.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('renders every r03 variant in DemoLab', async () => {
  for (const variant of r03Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name: variant.kind === 'good' ? 'Typed order' : 'Types that lie',
      }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good typed order handles the missing customer with a message', async () => {
  render(<DemoLab Demo={goodTypedOrderVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Typed order' });

  expect(screen.getByText('No customer name yet')).toBeDefined();
  expect(screen.getByText('Status: idle')).toBeDefined();

  // The typed ChangeEvent<HTMLInputElement> handler fills the optional customer.
  fireEvent.change(screen.getByLabelText('Customer name'), {
    target: { value: 'A customer' },
  });

  expect(await screen.findByText('Customer: A customer')).toBeDefined();
  expect(screen.getByText('Status: done')).toBeDefined();

  // The panel that explains each type in one line is part of the Good demo.
  const types = screen.getByRole('region', { name: 'Read the types' });
  expect(types.textContent).toContain('Union type:');
  expect(types.textContent).toContain('ChangeEvent<HTMLInputElement>');
  expect(types.textContent).toContain('List<T>');
});

it('the Bad types-that-lie panel shows the boundary message', async () => {
  render(<DemoLab Demo={typesThatLieVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Types that lie' });

  const box = await screen.findByRole('alert');
  expect(box.textContent).toContain('Error boundary');
  expect(box.textContent).toMatch(/Cannot read properties of undefined/);
  expect(box.textContent).toMatch(/toUpperCase/);
  // The page is still up: the Bad demo's own heading is still there.
  expect(screen.getByRole('heading', { name: 'Types that lie' })).toBeDefined();
});
