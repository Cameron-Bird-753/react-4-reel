// End-to-end test for lesson b12 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the four variants, the summary box and the seven sections; with the
// Bad plus-three-is-one variant one click on "+3" leaves the count at 1; the
// snapshot concept page shows its four parts and a lesson link; the three new
// Field Guide entries are reachable by search.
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

it('shows the title, four variants, the summary box and the seven sections at #/lesson/b12', async () => {
  render(<App />);
  goTo('#/lesson/b12');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'useState: state is a snapshot',
    }),
  ).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(
    4,
  );
  expect(screen.getByRole('radio', { name: 'Good: state is a snapshot' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: +3 adds only one' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: mutate the array' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: replace the object' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The updater form gives every call the result of the one before it/),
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

  // The Good demo has mounted and shows the initial state snapshot.
  expect(await screen.findByText('Count: 0')).toBeTruthy();
});

it('the plus-three-is-one variant shows 1 after one click on "+3"', async () => {
  render(<App />);
  goTo('#/lesson/b12');
  await screen.findByText('Count: 0');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: +3 adds only one' }));
  // The variant asks a prediction first; turn Predict first off so this test
  // can go straight to the demo it checks.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));

  // A variant switch starts a new DemoLab session; wait for its new root
  // before reading the demo it renders.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;

  const addThree = await within(demoRoot).findByRole('button', { name: '+3' });
  fireEvent.click(addThree);

  // The wrong result: all three calls read the same snapshot, so the count is 1.
  expect(within(demoRoot).getByText('Count: 1')).toBeDefined();
});

it('shows the snapshot concept card with its four parts and the b12 link', async () => {
  render(<App />);
  goTo('#/concepts/snapshot');

  expect(screen.getByRole('heading', { level: 1, name: 'Snapshot' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(
    screen
      .getByRole('link', { name: 'b12: useState: state is a snapshot' })
      .getAttribute('href'),
  ).toBe('#/lesson/b12');
});

it('finds the three new b12 entries by searching the Field Guide on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');
  const search = screen.getByRole('searchbox', { name: 'Search' });

  fireEvent.change(search, { target: { value: 'A value is one step behind' } });
  expect(screen.getByRole('link', { name: 'A value is one step behind' }).getAttribute('href')).toBe(
    '#/field-guide/value-one-step-behind',
  );

  fireEvent.change(search, { target: { value: 'Nothing updates after a change' } });
  expect(
    screen.getByRole('link', { name: 'Nothing updates after a change' }).getAttribute('href'),
  ).toBe('#/field-guide/nothing-updates-after-change');

  fireEvent.change(search, { target: { value: 'Updating an object loses its other fields' } });
  expect(
    screen
      .getByRole('link', { name: 'Updating an object loses its other fields' })
      .getAttribute('href'),
  ).toBe('#/field-guide/nested-object-loses-fields');
});

it('asks a prediction before the plus-three demo and marks the right choice correct', () => {
  render(<App />);
  goTo('#/lesson/b12');

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: +3 adds only one' }));

  expect(
    screen.getByText('Click "+3" once from a count of 0. What does the count show?'),
  ).toBeDefined();
  fireEvent.click(screen.getByRole('radio', { name: '1' }));

  const result = document.querySelector('.variant-prediction-result') as HTMLElement;
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain('the count goes up by one, not three');
});
