// End-to-end test for lesson a02 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m15-spec.md section
// a02): the lesson page shows the title, the three variants, the summary box and
// the seven sections; with the Bad "new props each render" variant, the row
// render counts grow while the filter is typed (the section's "E2E wrong
// result"); and the Field Guide search finds the two new performance entries.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

function rowRenders(root: HTMLElement, name: string): number {
  const text = within(root).getByText(new RegExp(`^${name} renders: \\d+$`)).textContent ?? '';
  return Number(text.match(/\d+/)?.[0] ?? '0');
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // A lesson or entry page mounts DemoLab; wait for its teardown microtask
  // before the next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a02', async () => {
  render(<App />);
  goTo('#/lesson/a02');

  expect(
    screen.getByRole('heading', { level: 1, name: 'memo, useMemo and useCallback' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: stable props keep rows quiet' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: new props each render' })).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: memo everything, wrong deps' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/props stay the same object, function and boolean/)).toBeDefined();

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

  // The Good demo has mounted and shows the filtered grid.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: a grid that keeps its rows quiet',
    }),
  ).toBeTruthy();
  expect(screen.getByRole('searchbox', { name: 'Filter widgets' })).toBeDefined();
});

it('the new-props row counts grow while typing in the filter (E2E wrong result)', async () => {
  const user = userEvent.setup();
  render(<App />);
  goTo('#/lesson/a02');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: a grid that keeps its rows quiet',
  });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: new props each render' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  expect(
    await within(demoRoot).findByRole('heading', {
      name: 'Ops Dashboard: memo that receives new props each render',
    }),
  ).toBeTruthy();
  const filter = within(demoRoot).getByRole('searchbox', { name: 'Filter widgets' });
  const before = rowRenders(demoRoot, 'Queue');

  await user.type(filter, 'queue');

  // The wrong result: the input shows the text, but the row kept rendering on
  // every keystroke although its data did not change.
  expect((filter as HTMLInputElement).value).toBe('queue');
  expect(rowRenders(demoRoot, 'Queue') - before).toBeGreaterThanOrEqual(5);
});

it('finds the two a02 performance entries by searching "memo" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'memo' },
  });

  expect(screen.getByRole('link', { name: "memo doesn't help" })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Huge list is slow' })).toBeDefined();
});
