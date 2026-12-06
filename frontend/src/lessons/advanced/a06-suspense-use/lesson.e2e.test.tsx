// End-to-end test for lesson a06 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m15-spec.md section
// a06): the lesson page shows the title, the three variants, the summary box
// and the seven sections; with the Bad "a new promise on every render" variant
// the page shows the guard message (the section's "E2E wrong result"); and the
// new Field Guide entry is found by a search. The slow-network setting is kept
// short so the Good demo's cached promises resolve inside a test.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';
import { labSettings, DEFAULT_NETWORK_DELAY_MS } from '../../../lab/settings';

const TEST_DELAY_MS = 20;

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
  labSettings.set({ networkDelayMs: TEST_DELAY_MS });
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a06', async () => {
  render(<App />);
  goTo('#/lesson/a06');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Suspense, lazy and use' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: one boundary per widget group' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: a new promise on every render' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: one boundary for the whole grid' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/revenue widget appears as soon as its cached promise resolves/),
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

  // The Good demo mounts and its widgets settle; the lazy widget also arrives.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: widgets that wait without hiding the grid',
    }),
  ).toBeTruthy();
  expect(await screen.findByText(/Revenue: 42/)).toBeDefined();
  expect(screen.getByText(/Insights widget, loaded on demand/)).toBeDefined();
});

it('the promise-in-render demo shows the guard message (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a06');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: widgets that wait without hiding the grid',
  });

  const firstRoot = document.querySelector('.demo-root');
  // Keep one act open across the variant switch and the demo's retry loop:
  // the looping Bad demo suspends again on every retry, and React warns if
  // that work is left after an un-awaited act scope.
  await act(async () => {
    fireEvent.click(
      screen.getByRole('radio', { name: 'Bad: a new promise on every render' }),
    );
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 600);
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
      name: 'Ops Dashboard: a new promise on every render',
    }),
  ).toBeTruthy();

  // The wrong result: the loading line keeps coming back, the guard stops the
  // loop after ten requests and the page shows what happened.
  expect(
    await within(demoRoot).findByText(/Stopped after 10 requests/, undefined, {
      timeout: 3000,
    }),
  ).toBeTruthy();
  expect(within(demoRoot).getByText('Requests started: 10')).toBeDefined();
});

it('finds the new Field Guide entry by searching "Loading never ends" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Loading never ends' },
  });

  const link = screen.getByRole('link', { name: 'Loading never ends with Suspense' });
  expect(link.getAttribute('href')).toBe('#/field-guide/suspends-forever');
});
