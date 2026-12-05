// End-to-end test for lesson b07 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the three variants, the summary box and the seven sections; with the
// Bad zero-on-screen variant the empty cup list shows a stray "0"; the Field
// Guide search finds the two new entries.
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/b07', async () => {
  render(<App />);
  goTo('#/lesson/b07');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'JSX becomes DOM: elements, components and hooks',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    3,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: counters with their own state' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: zero on screen' })).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: component called as a function' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/each element gets its own component instance/)).toBeDefined();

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

  // The Good demo has mounted and shows the two counters.
  expect(await screen.findByRole('heading', { name: 'Two counters, one component' })).toBeTruthy();
});

it('the zero-on-screen variant shows a stray 0 while the cup list is empty', async () => {
  render(<App />);
  goTo('#/lesson/b07');
  await screen.findByRole('heading', { name: 'Two counters, one component' });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: zero on screen' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before touching the buttons that belong to it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  // The wrong result: a bare 0 where the list should be.
  expect(await within(demoRoot).findByText('0')).toBeTruthy();
  expect(within(demoRoot).getByText('The list is empty.')).toBeDefined();

  // The page still works: adding the cups renders the list.
  fireEvent.click(within(demoRoot).getByRole('button', { name: 'Add two cups' }));
  expect(await within(demoRoot).findByText('Studio cup')).toBeTruthy();
  expect(within(demoRoot).queryByText('0')).toBeNull();
});

it('finds the zero-on-screen and hook-count entries by searching on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: '0 appears on screen' } });
  const zeroLink = screen.getByRole('link', { name: '0 appears on screen' });
  expect(zeroLink.getAttribute('href')).toBe('#/field-guide/zero-on-screen');

  fireEvent.change(search, { target: { value: 'rendered fewer or more hooks' } });
  const hooksLink = screen.getByRole('link', {
    name: 'Error: rendered fewer or more hooks than expected',
  });
  expect(hooksLink.getAttribute('href')).toBe('#/field-guide/hooks-count-changed');
});
