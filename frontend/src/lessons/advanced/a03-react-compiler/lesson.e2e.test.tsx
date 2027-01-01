// End-to-end test for lesson a03 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m15-spec.md section
// a03): the lesson page shows the title, the two variants, the summary box and
// the seven sections; with the Bad "rules the compiler skips" variant, the
// cards keep showing the previous filter value (the section's "E2E wrong
// result"). The section names no new Field Guide entry and no new concept card,
// so there is no extra page to open here.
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

it('shows the title, two variants, the summary box and the seven sections at #/lesson/a03', async () => {
  render(<App />);
  goTo('#/lesson/a03');

  expect(
    screen.getByRole('heading', { level: 1, name: 'React Compiler' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(
    screen.getByRole('radio', { name: 'Good: memoised by hand, compiler-style' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: rules the compiler skips' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/do by hand the kind of caching the compiler inserts automatically/),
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

  // The Good demo has mounted with the hand-written memo and the side panel.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: a grid memoised by hand',
    }),
  ).toBeTruthy();
  expect(screen.getByRole('searchbox', { name: 'Filter widgets' })).toBeDefined();
  expect(
    screen.getByRole('heading', { name: 'What the compiler would do' }),
  ).toBeDefined();
});

it('the rules-break cards keep the previous filter value (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a03');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: a grid memoised by hand',
  });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: rules the compiler skips' }));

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
      name: 'Ops Dashboard: a component the compiler cannot trust',
    }),
  ).toBeTruthy();
  const filter = within(demoRoot).getByRole('searchbox', { name: 'Filter widgets' });
  expect(within(demoRoot).getAllByText('Card shows: no filter')).toHaveLength(3);

  fireEvent.change(filter, { target: { value: 'queue' } });

  // The wrong result: the input shows the text, but the cards still show the
  // value from the previous render because the card read a ref while rendering.
  expect((filter as HTMLInputElement).value).toBe('queue');
  expect(within(demoRoot).getAllByText('Card shows: no filter')).toHaveLength(3);

  // One more change shows the same one-commit lag, not a one-off.
  fireEvent.change(filter, { target: { value: 'queuex' } });

  expect((filter as HTMLInputElement).value).toBe('queuex');
  expect(within(demoRoot).getAllByText('Card shows: queue')).toHaveLength(3);
});
