// End-to-end test for lesson b06 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the three variants, the summary box and the seven sections; the typo
// Bad variant shows its error box after "Add Jam" without crashing the page;
// the Field Guide search finds the new stack-trace-reading entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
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
  // The demos log every click on purpose; keep the test output quiet.
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  vi.restoreAllMocks();
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/b06', async () => {
  render(<App />);
  goTo('#/lesson/b06');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Debug kit 1: DevTools and the seven-step method',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    3,
  );
  expect(
    screen.getByRole('radio', { name: 'Good: loads prices and adds up the order' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: typo crashes the add' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: stale price list' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/fetches the fixture with fakeApi/)).toBeDefined();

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

  // The Good demo has mounted and shows an empty order.
  expect(await screen.findByText('Total: 0.00')).toBeTruthy();
});

it('the typo variant shows the error box after Add Jam without crashing the page', async () => {
  render(<App />);
  goTo('#/lesson/b06');
  await screen.findByText('Total: 0.00');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: typo crashes the add' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before touching the buttons that belong to it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  fireEvent.click(await within(demoRoot).findByRole('button', { name: 'Add Jam' }));

  const box = await within(demoRoot).findByRole('alert');
  expect(box.textContent).toContain('What the Console shows');
  expect(box.textContent).toContain('undefined');
  // The page is still usable: the order is empty and the total still shows.
  expect(within(demoRoot).getByText('Order: empty')).toBeDefined();
  expect(within(demoRoot).getByText('Total: 0.00')).toBeDefined();
});

it('finds the stack-trace entry by searching "code you never wrote" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'code you never wrote' },
  });

  const link = screen.getByRole('link', { name: 'The error points into code you never wrote' });
  expect(link.getAttribute('href')).toBe('#/field-guide/stack-trace-reading');
});
