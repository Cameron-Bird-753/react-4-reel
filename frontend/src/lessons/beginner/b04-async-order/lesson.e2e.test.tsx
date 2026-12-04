// End-to-end test for lesson b04 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the two variants and the seven sections; with the Bad variant and
// "First request slower" the page ends with red's results under
// "You picked: blue"; the concept card page and the Field Guide search work.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

const PICK_BUTTON = 'Pick red, then blue';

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

it('shows the title, two variants and the seven sections at #/lesson/b04', async () => {
  render(<App />);
  goTo('#/lesson/b04');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Async JS: promises, await, response order',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    2,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: ignores the stale answer' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: last response wins' })).toBeDefined();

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

  // The Good demo has mounted and shows its first prompt.
  expect(await screen.findByText('You picked: none yet')).toBeTruthy();
});

it('ends with red results under the blue pick for Bad with the first request slower', async () => {
  render(<App />);
  goTo('#/lesson/b04');
  await screen.findByText('You picked: none yet');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: last response wins' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before touching the select and the button that belong to it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;
  // The new session renders in a microtask, so wait for the demo's own select
  // before changing it.
  fireEvent.change(await within(demoRoot).findByLabelText('Delays'), {
    target: { value: 'first-slower' },
  });
  fireEvent.click(await within(demoRoot).findByRole('button', { name: PICK_BUTTON }));

  const results = await within(demoRoot).findByText('Results for red', {}, { timeout: 3000 });
  expect(results).toBeDefined();
  expect(within(demoRoot).getByText('You picked: blue')).toBeDefined();
  expect(within(demoRoot).getByText('Crimson kite')).toBeDefined();
  expect(within(demoRoot).queryByText('Cobalt kite')).toBeNull();
});

it('shows the async-order concept card at #/concepts/async-order', () => {
  render(<App />);
  goTo('#/concepts/async-order');

  expect(screen.getByRole('heading', { level: 1, name: 'Async order' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(
    screen.getByRole('link', { name: 'b04: Async JS: promises, await, response order' }),
  ).toBeDefined();
});

it('finds the old-results entry by searching "old search" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'old search' },
  });

  const link = screen.getByRole('link', { name: 'Old search results appear' });
  expect(link.getAttribute('href')).toBe('#/field-guide/old-results-appear');
});
