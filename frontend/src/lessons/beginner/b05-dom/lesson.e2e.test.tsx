// End-to-end test for lesson b05 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the two variants, the summary box and the seven sections; with the Bad
// variant the badge and the big number drift after "+1, +1, -1"; the Field
// Guide search finds the new two-displays-disagree entry.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/b05', async () => {
  render(<App />);
  goTo('#/lesson/b05');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'The DOM: nodes, events and two displays',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    2,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: one count, painted twice' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: two places drift' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/so they cannot drift/)).toBeDefined();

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

  // The Good demo has mounted and painted its one count in both places.
  expect(await screen.findByText('Count: 0')).toBeTruthy();
  expect(screen.getByLabelText('Big number').textContent).toBe('0');
});

it('the Bad variant ends with badge 2 and big number 1 after +1, +1, -1', async () => {
  render(<App />);
  goTo('#/lesson/b05');
  await screen.findByText('Count: 0');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: two places drift' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before touching the buttons that belong to it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  fireEvent.click(await within(demoRoot).findByRole('button', { name: '+1' }));
  fireEvent.click(within(demoRoot).getByRole('button', { name: '+1' }));
  fireEvent.click(within(demoRoot).getByRole('button', { name: '-1' }));

  expect(within(demoRoot).getByText('Count: 2')).toBeDefined();
  expect(within(demoRoot).getByLabelText('Big number').textContent).toBe('1');
});

it('finds the two-displays entry by searching "different numbers" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'different numbers' },
  });

  const link = screen.getByRole('link', {
    name: 'Two places on the page show different numbers for the same thing',
  });
  expect(link.getAttribute('href')).toBe('#/field-guide/two-displays-disagree');
});
