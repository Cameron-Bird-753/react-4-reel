// Demo tests for lesson b16 (docs/architecture/lesson-spec.md section 5 and
// lessons-m7-spec.md section b16 Tests): the Good form keeps the draft when it
// is hidden, resets it when the customer switches, and unmounts only on that
// switch; the component-inside-component form loses focus after one character;
// the conditional draft is empty after hiding and showing it; the unkeyed form
// shows the previous customer's draft for the new customer.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { labBus } from '../../../lab/bus';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b16Variants,
  componentInsideComponentVariant,
  goodCustomerNoteVariant,
  noResetOnSwitchVariant,
  unmountLosesDraftVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function draftInput(): HTMLInputElement {
  return screen.getByRole('textbox', { name: 'Draft note' }) as HTMLInputElement;
}

function unmountedComponents(): string[] {
  return labBus
    .getEvents()
    .filter((event) => event.kind === 'unmount')
    .map((event) => (event.kind === 'unmount' ? event.comp : ''));
}

// The lab numbers a component's instances per name, so a mount is a new
// instance number and a re-render keeps the old one. The Timeline prints the
// number as "NoteForm (2)".
function noteFormInstances(): number[] {
  const instances = new Set<number>();
  for (const event of labBus.getEvents()) {
    if (event.kind === 'render' && event.comp === 'NoteForm') {
      instances.add(event.instance);
    }
  }
  return Array.from(instances).sort((a, b) => a - b);
}

it('renders every b16 variant in DemoLab', async () => {
  for (const variant of b16Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good form keeps the draft when it is hidden and shown again', async () => {
  render(<DemoLab Demo={goodCustomerNoteVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Customer note' });

  fireEvent.change(draftInput(), { target: { value: 'milk first' } });
  fireEvent.click(screen.getByRole('button', { name: 'Hide draft' }));

  // The form is still mounted, inside the hidden wrapper, with its text.
  const hiddenInput = document.querySelector('input') as HTMLInputElement;
  expect(hiddenInput.closest('[hidden]')).not.toBeNull();
  expect(hiddenInput.value).toBe('milk first');

  fireEvent.click(screen.getByRole('button', { name: 'Show draft' }));
  expect(draftInput().value).toBe('milk first');
  expect(unmountedComponents()).not.toContain('NoteForm');
});

it('the Good form resets the draft when the customer switches', async () => {
  render(<DemoLab Demo={goodCustomerNoteVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Customer note' });

  fireEvent.change(draftInput(), { target: { value: 'milk first' } });
  fireEvent.click(screen.getByRole('button', { name: 'Switch customer' }));

  expect(
    screen.getByRole('heading', { name: 'Note for Customer B' }),
  ).toBeDefined();
  expect(draftInput().value).toBe('');
});

it('the Good form keeps one note form instance while hiding and replaces it only on switch', async () => {
  render(<DemoLab Demo={goodCustomerNoteVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Customer note' });

  fireEvent.change(draftInput(), { target: { value: 'milk first' } });
  expect(noteFormInstances()).toEqual([1]);

  fireEvent.click(screen.getByRole('button', { name: 'Hide draft' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show draft' }));

  // Hiding only changes CSS: the form re-renders as instance 1 and nothing
  // unmounts, so showing it needs no new mount.
  expect(noteFormInstances()).toEqual([1]);
  expect(unmountedComponents()).not.toContain('NoteForm');

  fireEvent.click(screen.getByRole('button', { name: 'Switch customer' }));
  await waitFor(() => expect(noteFormInstances()).toEqual([1, 2]));
  await waitFor(() => expect(unmountedComponents()).toContain('NoteForm'));
});

it('the component-inside-component form loses focus after one character', async () => {
  const user = userEvent.setup();
  render(<DemoLab Demo={componentInsideComponentVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Component defined inside the parent' });

  const input = draftInput();
  await user.type(input, 'a');

  // The input was unmounted and replaced by an empty one: the keystroke is
  // kept only in the parent's saved line, and the field has no focus.
  const rebuilt = draftInput();
  expect(document.activeElement).not.toBe(input);
  expect(document.activeElement).not.toBe(rebuilt);
  expect(rebuilt.value).toBe('');
  expect(screen.getByText('Saved: a')).toBeDefined();
});

it('the conditional draft is empty after hiding and showing it', async () => {
  render(<DemoLab Demo={unmountLosesDraftVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Draft removed from the page' });

  fireEvent.change(draftInput(), { target: { value: 'milk first' } });
  fireEvent.click(screen.getByRole('button', { name: 'Hide draft' }));
  expect(screen.queryByRole('textbox')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Show draft' }));
  expect(draftInput().value).toBe('');
});

it('the unkeyed form shows the previous draft for the new customer', async () => {
  render(<DemoLab Demo={noResetOnSwitchVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'No key on the form' });

  fireEvent.change(draftInput(), { target: { value: 'milk first' } });
  fireEvent.click(screen.getByRole('button', { name: 'Switch customer' }));

  expect(
    screen.getByRole('heading', { name: 'Note for Customer B' }),
  ).toBeDefined();
  expect(draftInput().value).toBe('milk first');
});
