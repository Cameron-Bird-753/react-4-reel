// Demo tests for lesson b10 (docs/architecture/lesson-spec.md section 5): the
// Good ticket number is made once, so it stays after typing; the Bad
// side-effect-in-render list grows with typing (assert growth, not a count);
// the Bad random-in-render ticket text changes after typing (compare the text
// before and after, no fixed random value). No demo throws, so the tests need
// no console.error spy.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b10Variants,
  goodTicketDeskVariant,
  randomInRenderVariant,
  sideEffectInRenderVariant,
} from './variants';

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('renders every b10 variant in DemoLab', async () => {
  for (const variant of b10Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={['mount', 'strict']} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good ticket number stays the same after typing a name', async () => {
  render(<DemoLab Demo={goodTicketDeskVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Ticket desk' });

  const ticketBefore = screen.getByText(/^Ticket: /).textContent;
  const sentList = screen.getByRole('list', { name: 'Sent events' });

  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
    target: { value: 'night desk' },
  });

  // The ticket was made once in the initializer; typing only re-rendered.
  expect(screen.getByText(/^Ticket: /).textContent).toBe(ticketBefore);
  // Typing sends nothing: the list is still empty.
  expect(within(sentList).queryAllByRole('listitem')).toHaveLength(0);
});

it('the Bad side effect in render adds lines to the sent list while typing', async () => {
  render(<DemoLab Demo={sideEffectInRenderVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Side effect in render' });

  const sentList = screen.getByRole('list', { name: 'Sent events' });
  const input = screen.getByRole('textbox', { name: 'Name' });
  const before = within(sentList).getAllByRole('listitem').length;

  fireEvent.change(input, { target: { value: 'night desk' } });

  // The render wrote to the log, so the list grew without a send.
  const after = within(sentList).getAllByRole('listitem').length;
  expect(after).toBeGreaterThan(before);
});

it('the Bad random in render changes the ticket text after typing', async () => {
  render(<DemoLab Demo={randomInRenderVariant.Demo} controls={['mount', 'strict']} />);
  await screen.findByRole('heading', { name: 'Random ticket number' });

  const ticketBefore = screen.getByText(/^Ticket: /).textContent;

  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
    target: { value: 'night desk' },
  });

  // A render must not make new random values; compare the two texts only.
  expect(screen.getByText(/^Ticket: /).textContent).not.toBe(ticketBefore);
});
