// End-to-end test for lesson b11 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the four variants, the summary box and the seven sections; with the
// Bad class-toggle-drift variant the panel is visible while the label says
// "Closed"; the two new dom-refs Field Guide entries are reachable by search.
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

it('shows the title, four variants, the summary box and the seven sections at #/lesson/b11', async () => {
  render(<App />);
  goTo('#/lesson/b11');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Fighting React: touching the DOM yourself',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    4,
  );
  expect(screen.getByRole('radio', { name: 'Good: state drives the panel' })).toHaveProperty(
    'checked',
    true,
  );
  expect(
    screen.getByRole('radio', { name: 'Bad: React overwrites your change' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: remove a React-owned node' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: class toggle drifts from state' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The panel's className and the button's label both come from one/),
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

  // The Good demo has mounted and shows the state-driven panel closed.
  expect(await screen.findByText('Panel: closed')).toBeTruthy();
});

it('the class-toggle-drift variant shows "Closed" while the panel is visible', async () => {
  render(<App />);
  goTo('#/lesson/b11');
  await screen.findByText('Panel: closed');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: class toggle drifts from state' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const toggle = await within(demoRoot).findByRole('button', { name: 'Toggle panel' });
  fireEvent.click(toggle);

  // The wrong result: the class made the panel visible, but the state the label
  // reads never changed.
  const panel = demoRoot.querySelector('#b11-drift-panel');
  expect(panel?.classList.contains('open')).toBe(true);
  expect(within(demoRoot).getByText('Panel: Closed')).toBeDefined();
});

it('finds the two new b11 entries by searching the Field Guide on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'Your DOM change gets undone' } });
  expect(
    screen
      .getByRole('link', { name: 'Your DOM change gets undone' })
      .getAttribute('href'),
  ).toBe('#/field-guide/dom-change-undone');

  fireEvent.change(search, { target: { value: 'NotFoundError: removeChild crash' } });
  expect(
    screen
      .getByRole('link', { name: 'NotFoundError: removeChild crash' })
      .getAttribute('href'),
  ).toBe('#/field-guide/removechild-crash');
});
