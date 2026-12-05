// End-to-end test for lesson b15 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the four variants, the summary box and the
// seven sections; with the Bad index-key variant, the Tea note appears in
// another row after "Sort by price"; the five new Field Guide entries are
// reachable by search.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, four variants, the summary box and the seven sections at #/lesson/b15', async () => {
  render(<App />);
  goTo('#/lesson/b15');

  expect(screen.getByRole('heading', { level: 1, name: 'Lists and keys' })).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    4,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: keys by product id' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: index keys' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: random keys' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: missing key' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/Every row has a product name and its own note input/),
  ).toBeDefined();

  for (const section of [
    'Plain',
    'Technical',
    'What breaks & why',
    'How to spot it',
    'React 18 vs 19',
    'Code review',
    'Want to know more?',
  ]) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }

  // The Good demo has mounted and shows its product rows.
  expect(await screen.findByRole('heading', { name: 'Notes keyed by product' })).toBeTruthy();
  expect(screen.getByRole('textbox', { name: 'Note for Tea Tin' })).toBeDefined();
});

it('the index-keys variant shows the Tea note in another row after sorting', async () => {
  render(<App />);
  goTo('#/lesson/b15');
  await screen.findByRole('heading', { name: 'Notes keyed by product' });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: index keys' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const teaNote = await within(demoRoot).findByRole('textbox', { name: 'Note for Tea Tin' });
  fireEvent.change(teaNote, { target: { value: 'milk first' } });
  fireEvent.click(within(demoRoot).getByRole('button', { name: 'Sort by price' }));

  // The wrong result: the note stays at the old position, under Dawn Watch.
  const dawnNote = within(demoRoot).getByRole('textbox', {
    name: 'Note for Dawn Watch',
  }) as HTMLInputElement;
  const teaNoteAfter = within(demoRoot).getByRole('textbox', {
    name: 'Note for Tea Tin',
  }) as HTMLInputElement;
  expect(dawnNote.value).toBe('milk first');
  expect(teaNoteAfter.value).toBe('');
});

it('finds the new b15 list and state entries by searching the Field Guide on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'Typed text jumps to another row' } });
  expect(
    screen
      .getByRole('link', { name: 'Typed text jumps to another row' })
      .getAttribute('href'),
  ).toBe('#/field-guide/typed-text-jumps-row');

  fireEvent.change(search, { target: { value: 'Missing key warning' } });
  expect(screen.getByRole('link', { name: 'Missing key warning' }).getAttribute('href')).toBe(
    '#/field-guide/missing-key-warning',
  );

  fireEvent.change(search, { target: { value: 'Duplicate key warning, items vanish' } });
  expect(
    screen.getByRole('link', { name: 'Duplicate key warning, items vanish' }).getAttribute('href'),
  ).toBe('#/field-guide/duplicate-key-items-vanish');

  fireEvent.change(search, { target: { value: 'Whole list flashes on every update' } });
  expect(
    screen
      .getByRole('link', { name: 'Whole list flashes on every update' })
      .getAttribute('href'),
  ).toBe('#/field-guide/whole-list-flashes');

  fireEvent.change(search, { target: { value: 'State leaks into the wrong item' } });
  expect(
    screen
      .getByRole('link', { name: 'State leaks into the wrong item' })
      .getAttribute('href'),
  ).toBe('#/field-guide/state-leaks-wrong-item');
});
