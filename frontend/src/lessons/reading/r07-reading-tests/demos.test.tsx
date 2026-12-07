// Demo tests for lesson r07 (docs/architecture/lessons-m11-spec.md section r07
// Tests): the Good mapping outlines and names the UI part a chosen test line
// proves, and the Bad fixture shows its three findings and the "still passes"
// text after the mutation toggle.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  goodTestReaderVariant,
  r07Variants,
  testThatTestsNothingVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every r07 variant in DemoLab', async () => {
  for (const variant of r07Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount']} />);

    expect(
      await screen.findByRole('heading', {
        name:
          variant.kind === 'good'
            ? 'Read the test beside the component'
            : 'A test that tests nothing',
      }),
    ).toBeDefined();
    expect(
      screen.getByRole('region', {
        name: variant.kind === 'good' ? 'Test file' : 'Test run',
      }),
    ).toBeDefined();

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good mapping outlines and names the part a chosen test line proves', async () => {
  render(<DemoLab Demo={goodTestReaderVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the test beside the component' });

  const addButton = screen.getByRole('button', { name: 'Add Jam to cart' });
  expect(addButton.getAttribute('data-outlined')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'adds a product the way a user does' }));

  expect(addButton.getAttribute('data-outlined')).toBe('true');
  expect(
    screen.getByText(/Outlined part: the 'Add Jam to cart' button \(role=button/),
  ).toBeDefined();

  // A different test line moves the outline to the part that line proves.
  fireEvent.click(screen.getByRole('button', { name: 'checks the total the user reads' }));

  expect(addButton.getAttribute('data-outlined')).toBeNull();
  expect(screen.getByRole('status').getAttribute('data-outlined')).toBe('true');
  expect(
    screen.getByText(/Outlined part: the total status line \(role=status\)/),
  ).toBeDefined();
});

it('the Good live panel shows the count the fixture tests assert', async () => {
  render(<DemoLab Demo={goodTestReaderVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'Read the test beside the component' });

  // The fixture tests assert these same two strings, so the text beside the
  // panel and the screen cannot drift apart.
  expect(screen.getByText('Cart: 0 items')).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Add Jam to cart' }));

  expect(screen.getByText('Cart: 1 item')).toBeDefined();
});

it('the Bad fixture shows three findings and "still passes" after the mutation toggle', async () => {
  render(<DemoLab Demo={testThatTestsNothingVariant.Demo} controls={['mount']} />);
  await screen.findByRole('heading', { name: 'A test that tests nothing' });

  const findings = screen.getByRole('region', { name: 'Findings' });
  expect(
    within(findings)
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent),
  ).toEqual([
    'It asserts on a mock it set itself',
    'getByTestId finds an element that always exists',
    'No await on an async result',
  ]);

  expect(screen.queryByText(/still passes/i)).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Break the component (mutation)' }));

  expect(
    await screen.findByText(
      /The component is broken, and the suite still passes: 3 tests passed, 0 failed\./,
    ),
  ).toBeDefined();

  // The broken component is visible: adding a product changes neither the
  // count nor the total, yet the simulated test result still passes.
  fireEvent.click(screen.getByRole('button', { name: 'Add Jam to cart' }));
  expect(screen.getByText('Cart: 0 items')).toBeDefined();
  expect(screen.getByText('Total: $0.00')).toBeDefined();
});
