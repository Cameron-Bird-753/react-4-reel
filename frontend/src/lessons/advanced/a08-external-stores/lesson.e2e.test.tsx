// End-to-end test for lesson a08 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// lessons-m16-spec.md section a08): the lesson page shows the title, the three
// variants, the summary box and the seven sections; with the Bad "a snapshot
// that is a new object every time" variant the page shows the guard message
// (the section's "E2E wrong result"); and the new Field Guide entry is found
// by a search. That Bad variant makes React log the getSnapshot warning, so
// the test silences console.error and restores it afterwards.
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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
});

afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a08', async () => {
  render(<App />);
  goTo('#/lesson/a08');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'External stores and useSyncExternalStore',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: one store, every widget in step' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: every widget keeps its own copy' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', {
      name: 'Bad: a snapshot that is a new object every time',
    }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/every commit still shows the same number/),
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

  // The Good demo mounts and shows its two widgets on the one store.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: one store, every widget in step',
    }),
  ).toBeTruthy();
  expect(await screen.findAllByText('Jobs per minute: 12')).toHaveLength(2);
});

it('the new-object snapshot demo shows the guard message (E2E wrong result)', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  render(<App />);
  goTo('#/lesson/a08');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: one store, every widget in step',
  });

  const firstRoot = document.querySelector('.demo-root');
  // Keep one act open across the variant switch and the new root's first
  // renders, so the loop and the guard message land inside it.
  await act(async () => {
    fireEvent.click(
      screen.getByRole('radio', {
        name: 'Bad: a snapshot that is a new object every time',
      }),
    );
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 100);
    });
  });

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
      name: 'Ops Dashboard: a snapshot that is a new object every time',
    }),
  ).toBeTruthy();
  // The wrong result: the endless re-render was stopped by the demo guard.
  const alert = await within(demoRoot).findByRole('alert');
  expect(alert.textContent).toContain('Stopped after 50 snapshot checks');

  consoleError.mockRestore();
});

it('finds the new Field Guide entry by searching "Two widgets show different values for a moment" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Two widgets show different values for a moment' },
  });

  const link = screen.getByRole('link', {
    name: 'Two widgets show different values for a moment',
  });
  expect(link.getAttribute('href')).toBe(
    '#/field-guide/widgets-disagree-mid-update',
  );
});
