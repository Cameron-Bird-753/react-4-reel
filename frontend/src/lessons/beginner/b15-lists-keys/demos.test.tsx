// Demo tests for lesson b15 (docs/architecture/lesson-spec.md section 5 and
// lessons-m7-spec.md section b15 Tests): the Good list keeps each note with its
// product after a sort and a delete; the index-key list puts the Tea note in
// another row after sorting; the random-key list loses focus after one
// character; the list without keys logs the unique-key warning. The missing-key
// warning goes to console.error, so the tests silence it and assert on the spy.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b15Variants,
  goodProductNotesVariant,
  indexKeysVariant,
  missingKeyVariant,
  randomKeysVariant,
} from './variants';

const CONTROLS = ['mount', 'strict'] as const;

beforeEach(() => {
  // React 19 reports the missing-key warning with console.error; the test
  // asserts on it, so keep the output quiet while the spy records it.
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

function inputValue(name: string): string {
  return (screen.getByRole('textbox', { name }) as HTMLInputElement).value;
}

// React logs the missing-key warning once per component name, so this test
// runs before the smoke test renders the same variant; the spy records the
// first render's warning and later renders are deduped by React.
it('the missing-key list logs the unique-key warning', async () => {
  render(<DemoLab Demo={missingKeyVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'List without keys' });

  expect(consoleErrorText()).toMatch(/unique "key"/i);
});

it('renders every b15 variant in DemoLab', async () => {
  for (const variant of b15Variants) {
    const view = render(<DemoLab Demo={variant.Demo} controls={[...CONTROLS]} />);

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0),
    );

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good list keeps the Tea note with Tea after deleting the first row and sorting', async () => {
  render(<DemoLab Demo={goodProductNotesVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Notes keyed by product' });

  fireEvent.change(screen.getByRole('textbox', { name: 'Note for Tea Tin' }), {
    target: { value: 'milk first' },
  });

  // Delete Dawn Watch, then sort the two remaining products by price.
  fireEvent.click(screen.getByRole('button', { name: 'Delete first' }));
  fireEvent.click(screen.getByRole('button', { name: 'Sort by price' }));

  // The note is still in Tea Tin's row, and Tea Tin is now the first row.
  expect(inputValue('Note for Tea Tin')).toBe('milk first');
  expect(inputValue('Note for Trail Mug')).toBe('');
  expect(
    screen.getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent),
  ).toEqual(['Tea Tin', 'Trail Mug']);
});

it('the index-keys list shows the Tea note in another row after sorting', async () => {
  render(<DemoLab Demo={indexKeysVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'Rows keyed by position' });

  fireEvent.change(screen.getByRole('textbox', { name: 'Note for Tea Tin' }), {
    target: { value: 'milk first' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Sort by price' }));

  // The wrong result: the note stays at the old position, now Dawn Watch's row.
  expect(inputValue('Note for Dawn Watch')).toBe('milk first');
  expect(inputValue('Note for Tea Tin')).toBe('');
});

it('the random-keys list loses focus after typing one character', async () => {
  const user = userEvent.setup();
  render(<DemoLab Demo={randomKeysVariant.Demo} controls={[...CONTROLS]} />);
  await screen.findByRole('heading', { name: 'New keys on every render' });

  const input = screen.getByRole('textbox', { name: 'Note for Dawn Watch' });
  await user.type(input, 'a');

  // The row was thrown away and rebuilt: the old node and the new node both
  // lack focus, so the learner cannot keep typing.
  const rebuilt = screen.getByRole('textbox', { name: 'Note for Dawn Watch' });
  expect(document.activeElement).not.toBe(input);
  expect(document.activeElement).not.toBe(rebuilt);
  expect((rebuilt as HTMLInputElement).value).toBe('a');
});
