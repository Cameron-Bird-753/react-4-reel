// Demo tests for lesson a01 (docs/architecture/lessons-m15-spec.md section a01
// Tests): the Good widget grid keeps a note when a widget switches its view and
// when the grid is reordered; the Bad type-change variant loses the note after
// one switch, and the Bad conditional banner shifts the notes by one position
// and loses the first note. Rendering the unkeyed Bad list makes React print
// its "unique key" warning, so that test silences console.error and restores it.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a01Variants,
  conditionalPositionShiftVariant,
  goodWidgetSwapVariant,
  typeChangeResetsVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof a01Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function noteValue(name: string): string {
  return (screen.getByRole('textbox', { name }) as HTMLInputElement).value;
}

// The Bad position-shift variant renders an array without keys on purpose:
// React prints its "unique key" warning, which is the expected output here.
function silenceKeyWarning() {
  return vi.spyOn(console, 'error').mockImplementation(() => undefined);
}

it('renders every a01 variant in DemoLab', async () => {
  const consoleError = silenceKeyWarning();

  for (const variant of a01Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);
    await screen.findByRole('heading', { level: 3 });

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }

  consoleError.mockRestore();
});

it('the Good grid keeps the note when a widget switches its view', async () => {
  renderDemo(goodWidgetSwapVariant.Demo);
  const note = await screen.findByRole('textbox', { name: 'Note for Requests' });

  fireEvent.change(note, { target: { value: 'check the queue' } });
  fireEvent.click(screen.getByRole('button', { name: 'Show Requests as a table' }));

  expect(noteValue('Note for Requests')).toBe('check the queue');
  expect(screen.getByRole('table', { name: 'Requests, table view' })).toBeDefined();
});

it('the Good grid keeps each note with its widget when the order changes', async () => {
  renderDemo(goodWidgetSwapVariant.Demo);
  const note = await screen.findByRole('textbox', { name: 'Note for Requests' });

  fireEvent.change(note, { target: { value: 'check the queue' } });
  fireEvent.click(screen.getByRole('button', { name: 'Move Requests down' }));

  const cards = within(screen.getByRole('list', { name: 'Widget grid' })).getAllByRole(
    'listitem',
  );
  expect(within(cards[0] as HTMLElement).getByRole('heading', { level: 4 }).textContent).toBe(
    'Queue',
  );
  expect(within(cards[1] as HTMLElement).getByRole('heading', { level: 4 }).textContent).toBe(
    'Requests',
  );
  // The note moved with Requests, so a reorder did not reset it.
  expect(
    (within(cards[1] as HTMLElement).getByRole('textbox') as HTMLInputElement).value,
  ).toBe('check the queue');
});

it('the type-change variant loses the note when the view switches', async () => {
  renderDemo(typeChangeResetsVariant.Demo);
  const note = await screen.findByRole('textbox', { name: 'Note for Requests' });

  fireEvent.change(note, { target: { value: 'check the queue' } });
  fireEvent.click(screen.getByRole('button', { name: 'Show Requests as a table' }));

  expect(noteValue('Note for Requests')).toBe('');
  expect(screen.getAllByText('No note yet.')).toHaveLength(3);
});

it('the position-shift variant loses the first note and moves the others', async () => {
  const consoleError = silenceKeyWarning();
  renderDemo(conditionalPositionShiftVariant.Demo);
  const note = await screen.findByRole('textbox', { name: 'Note for Requests' });

  fireEvent.change(note, { target: { value: 'check the queue' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Note for Queue' }), {
    target: { value: 'watch the faults' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Show banner' }));

  expect(screen.getByRole('status')).toBeDefined();
  // Requests now shows Queue's note; Requests' own note is gone, and Queue is
  // left with the empty note that used to belong to Faults.
  expect(noteValue('Note for Requests')).toBe('watch the faults');
  expect(noteValue('Note for Queue')).toBe('');

  consoleError.mockRestore();
});
