// End-to-end test for lesson a12 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// docs/architecture/lessons-m16-spec.md section 0 and section a12): the lesson
// page shows the title, the two variants, the summary box and the seven
// sections; with the Bad "the dashboard with eight seeded bugs" variant the
// page shows the section's "E2E wrong result": duplicate ids, so clicking the
// second "Name" label focuses the first input. Section a12 lists no new Field
// Guide entry, so there is no search check here.
//
// The Bad dashboard mounts its promise-in-render widget immediately and its
// retry loop needs an awaited act scope (lesson a06's e2e test makes the same
// move). The variant switch therefore opens one act and waits for the guard
// message before the test reads the rest of the dashboard.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts a new session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

it('shows the title, two variants, the summary box and the seven sections at #/lesson/a12', async () => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  render(<App />);
  goTo('#/lesson/a12');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Advanced capstone: review the Dashboard',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(
    screen.getByRole('radio', { name: 'Good: a dashboard with no known bugs' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: the dashboard with eight seeded bugs' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/the widget rows are memoised with stable props, the filter keeps the input responsive/),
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

  // The Good demo mounts with StrictMode off by default and records one analytics event.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: a dashboard with no known bugs',
    }),
  ).toBeTruthy();
  expect(await screen.findByText('Analytics events recorded: 1')).toBeDefined();
});

it('the Bad variant shows duplicate ids: the second label focuses the first input (E2E wrong result)', async () => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  render(<App />);
  goTo('#/lesson/a12');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: a dashboard with no known bugs',
  });

  const firstRoot = document.querySelector('.demo-root');

  // One act across the switch and the promise-in-render guard, so the retry
  // loop settles inside the act scope.
  await act(async () => {
    fireEvent.click(
      screen.getByRole('radio', {
        name: 'Bad: the dashboard with eight seeded bugs',
      }),
    );
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 500);
    });
  });

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector<HTMLElement>('.demo-root');
  if (demoRoot === null) {
    throw new Error('the seeded-dashboard-bugs demo root is missing');
  }

  expect(
    await within(demoRoot).findByRole('heading', {
      name: 'Ops Dashboard: eight seeded bugs to review',
    }),
  ).toBeTruthy();
  // The promise-in-render guard has stopped its loop by now.
  await within(demoRoot).findByText(/Stopped after 10 requests/, undefined, {
    timeout: 2000,
  });

  fireEvent.click(within(demoRoot).getByRole('button', { name: 'Open widget settings' }));

  // The wrong result: the overlay is not a dialog, and both fields share one
  // id, so the second label points at the first input.
  expect(within(demoRoot).queryByRole('dialog')).toBeNull();
  expect(demoRoot.querySelectorAll('#widget-name')).toHaveLength(2);
  const firstInput = demoRoot.querySelector<HTMLInputElement>('#widget-name');
  expect(firstInput).not.toBeNull();

  const user = userEvent.setup();
  await user.click(within(demoRoot).getByText('Name (copy B)'));
  expect(document.activeElement).toBe(firstInput);
});

it('links the Plain paragraph to the two a12 sandbox starters and no longer says editor: planned', () => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  render(<App />);
  goTo('#/lesson/a12');

  expect(
    screen.getByRole('link', { name: 'the analytics that sends twice' }).getAttribute('href'),
  ).toBe('#/sandbox?starter=a12-analytics');
  expect(
    screen.getByRole('link', { name: 'the two fields that share one id' }).getAttribute('href'),
  ).toBe('#/sandbox?starter=a12-duplicate-id');
  expect(document.body.textContent).not.toContain('editor: planned');
});
