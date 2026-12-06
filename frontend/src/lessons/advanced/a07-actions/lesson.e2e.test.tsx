// End-to-end test for lesson a07 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// lessons-m16-spec.md section a07): the lesson page shows the title, the three
// variants, the summary box and the seven sections; with the Bad "a name that
// never rolls back" variant the page keeps the wrong name after a failed save
// (the section's "E2E wrong result"); and the new Field Guide entry is found
// by a search. The network delay is kept short so the fake save settles inside
// a test.
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a07', async () => {
  render(<App />);
  goTo('#/lesson/a07');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Actions and forms in React 19' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: a form action that rolls back' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: a name that never rolls back' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: two saves from one click' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/rejected save puts the previous name back/),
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

  // The Good demo mounts and shows its settings form with the saved name.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard settings: a name that rolls back',
    }),
  ).toBeTruthy();
  expect(await screen.findByText('Widget name: Ops grid')).toBeDefined();
});

it('the no-rollback demo keeps the wrong name after the failure (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a07');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard settings: a name that rolls back',
  });

  const firstRoot = document.querySelector('.demo-root');
  // Keep one act open across the variant switch and the fake save, so the
  // demo's pending update lands inside it.
  await act(async () => {
    fireEvent.click(
      screen.getByRole('radio', { name: 'Bad: a name that never rolls back' }),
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
      name: 'Ops Dashboard settings: a name that never rolls back',
    }),
  ).toBeTruthy();

  fireEvent.click(
    within(demoRoot).getByRole('checkbox', { name: 'Server rejects the save' }),
  );
  fireEvent.change(
    within(demoRoot).getByRole('textbox', { name: 'New widget name' }),
    { target: { value: 'Renamed grid' } },
  );
  fireEvent.click(within(demoRoot).getByRole('button', { name: 'Save name' }));

  // The wrong result: the save fails, the error appears, and the rejected
  // name is still on screen instead of the saved one.
  const alert = await within(demoRoot).findByRole('alert');
  expect(alert.textContent).toContain('was not rolled back');
  expect(within(demoRoot).getByText('Widget name: Renamed grid')).toBeDefined();
  expect(within(demoRoot).queryByText('Widget name: Ops grid')).toBeNull();
});

it('finds the new Field Guide entry by searching "The new name stays after a failed save" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'The new name stays after a failed save' },
  });

  const link = screen.getByRole('link', {
    name: 'The new name stays after a failed save',
  });
  expect(link.getAttribute('href')).toBe(
    '#/field-guide/optimistic-not-rolled-back',
  );
});
