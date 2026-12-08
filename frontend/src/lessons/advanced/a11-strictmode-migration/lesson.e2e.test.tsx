// End-to-end test for lesson a11 through the app shell
// (docs/architecture/lesson-spec.md sections 1 and 11 and
// lessons-m16-spec.md section a11): the lesson page shows the title, the three
// variants, the summary box and the seven sections; with the Bad
// effect-not-idempotent variant the analytics log holds two sends (the
// section's "E2E wrong result"); and the new Field Guide entries are found by
// a search. DemoLab starts with StrictMode off (usability-spec section 2), so
// the wrong-result test turns it on first: r4r-1098 keeps StrictMode outside
// the Profiler, and that shape is what makes the dev setup -> cleanup -> setup
// cycle give the Bad demo its second send.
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
import { resetUiPrefs, setUiPrefs } from '../../../app/uiPrefs';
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
  resetUiPrefs();
  window.localStorage.clear();
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a11', async () => {
  render(<App />);
  goTo('#/lesson/a11');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'StrictMode deep dive and 18 -> 19 migration traps',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', {
      name: 'Good: an idempotent analytics effect',
    }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', {
      name: 'Bad: an analytics effect that is not idempotent',
    }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: React 18 code under React 19' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/reports the page view under a fixed id and records that id only once/),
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

  // The Good demo mounts with StrictMode off by default and records one event.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: one analytics event under StrictMode',
    }),
  ).toBeTruthy();
  // The effect's state updates land in a later commit than the heading.
  expect(await screen.findByText('Analytics events recorded: 1')).toBeDefined();
});

it('the effect-not-idempotent demo sends two events with StrictMode on (E2E wrong result)', async () => {
  // The extra send needs StrictMode on; the lab starts it off.
  setUiPrefs({ strictMode: true });
  render(<App />);
  goTo('#/lesson/a11');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: one analytics event under StrictMode',
  });

  const firstRoot = document.querySelector('.demo-root');

  fireEvent.click(
    screen.getByRole('radio', {
      name: 'Bad: an analytics effect that is not idempotent',
    }),
  );

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector<HTMLElement>('.demo-root');
  if (demoRoot === null) {
    throw new Error('the effect-not-idempotent demo root is missing');
  }

  expect(
    await within(demoRoot).findByRole('heading', {
      name: 'Ops Dashboard: analytics sent twice in development',
    }),
  ).toBeTruthy();

  // The wrong result: one page view, two sends of the same event.
  expect(await within(demoRoot).findByText('Analytics events sent: 2')).toBeDefined();
  expect(
    within(within(demoRoot).getByRole('list', { name: 'Analytics event log' })).getAllByRole(
      'listitem',
    ),
  ).toHaveLength(2);
});

it('finds the new Field Guide entries on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'sent twice in development' },
  });
  expect(
    screen.getByRole('link', {
      name: 'Analytics or a log is sent twice in development',
    }).getAttribute('href'),
  ).toBe('#/field-guide/analytics-sent-twice');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'render is not a function' },
  });
  expect(
    screen.getByRole('link', { name: 'ReactDOM.render is not a function' }).getAttribute('href'),
  ).toBe('#/field-guide/render-is-not-a-function');
});
