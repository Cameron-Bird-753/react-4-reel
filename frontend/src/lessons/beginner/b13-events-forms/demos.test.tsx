// Demo tests for lesson b13 (docs/architecture/lessons-spec.md section 5 and
// lessons-m7-spec.md section b13 Tests): the Good form updates on typing and
// shows the order line for each of its two orders; the Bad forms keep the old
// value after typing (with the Console warning), show Order A's name after
// submitting Order B, and show "21" for a string quantity plus one. React logs
// the two controlled-input warnings to the Console, so the tests silence
// console.error and restore it afterwards.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b13Variants,
  getElementByIdVariant,
  goodCheckoutVariant,
  stringQuantityVariant,
  undefinedToControlledVariant,
  valueWithoutOnChangeVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

beforeEach(() => {
  // React 19 reports the value-without-onChange and uncontrolled-to-controlled
  // warnings with console.error; the tests assert on them, so keep the output
  // quiet while the spy records them.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

function consoleErrorText(): string {
  return vi
    .mocked(console.error)
    .mock.calls.flat()
    .map((value) => String(value))
    .join(' ');
}

it('renders every b13 variant in DemoLab', async () => {
  for (const variant of b13Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good form updates on typing and shows an order line for each form', async () => {
  render(<DemoLab Demo={goodCheckoutVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'A form per order' });

  const orderA = screen.getByRole('form', { name: 'Order A' });
  const orderB = screen.getByRole('form', { name: 'Order B' });

  fireEvent.change(within(orderA).getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Wren' },
  });
  fireEvent.change(within(orderA).getByRole('spinbutton', { name: 'Quantity' }), {
    target: { value: '2' },
  });
  fireEvent.change(within(orderB).getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Ash' },
  });

  // Each form keeps its own values: typing in one does not touch the other.
  expect(
    (within(orderA).getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value,
  ).toBe('Wren');
  expect(
    (within(orderB).getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value,
  ).toBe('Ash');

  fireEvent.click(within(orderA).getByRole('button', { name: 'Place order' }));
  fireEvent.click(within(orderB).getByRole('button', { name: 'Place order' }));

  expect(within(orderA).getByText('Ordered 2 x Wren')).toBeDefined();
  expect(within(orderB).getByText('Ordered 1 x Ash')).toBeDefined();
});

it('the value-without-onchange variant keeps the old value and warns', async () => {
  render(<DemoLab Demo={valueWithoutOnChangeVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Typing does nothing' });

  const input = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
  expect(input.value).toBe('Scout');

  fireEvent.change(input, { target: { value: 'Wren' } });

  // The input stays at the rendered value; the keystroke cannot change it.
  expect(input.value).toBe('Scout');
  expect(screen.getByText('Name in state: Scout')).toBeDefined();
  expect(consoleErrorText()).toContain('onChange');
});

it('the undefined-to-controlled variant warns when the value becomes a string', async () => {
  render(<DemoLab Demo={undefinedToControlledVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Undefined becomes a string' });

  fireEvent.click(screen.getByRole('button', { name: 'Fill the name' }));

  expect(screen.getByText('Name: Scout')).toBeDefined();
  expect(consoleErrorText()).toMatch(/uncontrolled input to (be )?controlled/i);
});

it('the getElementById variant shows Order A’s name after submitting Order B', async () => {
  render(<DemoLab Demo={getElementByIdVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Both forms use the same id' });

  const orderA = screen.getByRole('form', { name: 'Order A' });
  const orderB = screen.getByRole('form', { name: 'Order B' });

  fireEvent.change(within(orderA).getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Wren' },
  });
  fireEvent.change(within(orderB).getByRole('textbox', { name: 'Name' }), {
    target: { value: 'Ash' },
  });

  fireEvent.click(within(orderB).getByRole('button', { name: 'Place order' }));

  // The wrong result: Order B reads the first field with id "order-name".
  expect(within(orderB).getByText('Order B: Wren')).toBeDefined();
  expect(within(orderB).queryByText('Order B: Ash')).toBeNull();
});

it('the string-quantity variant shows 21 for a quantity of 2 plus one', async () => {
  render(<DemoLab Demo={stringQuantityVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Quantity stays a string' });

  fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity' }), {
    target: { value: '2' },
  });

  // The wrong result: text "2" plus 1 joins into "21".
  expect(screen.getByText('Total: 21')).toBeDefined();
});
