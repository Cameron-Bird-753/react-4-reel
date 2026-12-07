// End-to-end test for lesson b19 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the five variants, the summary box and the
// seven sections; with the Bad last-response-wins variant and "First request
// slower", typing "sho" then "shoe" ends with the sho results under the query
// shoe; a Field Guide search finds the new spinner entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

function typeSearch(root: HTMLElement, value: string) {
  fireEvent.change(within(root).getByLabelText('Search'), { target: { value } });
}

beforeEach(() => {
  // The fixed delay modes add the slider's wait, so the tests set it to 0 to
  // get the exact 600 ms / 100 ms race.
  labSettings.set({ networkDelayMs: 0 });
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts its session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

it('shows the title, five variants, the summary box and the seven sections at #/lesson/b19', async () => {
  render(<App />);
  goTo('#/lesson/b19');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Async in effects: out-of-order responses',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(5);
  expect(
    screen.getByRole('radio', { name: 'Good: ignore late answers' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Good: abort in cleanup' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: last response wins' })).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: no loading or error state' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: set state after unmount' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/the effect's cleanup raises an ignore flag/)).toBeDefined();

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

  // The Good demo has mounted and shows its search box.
  expect(await screen.findByRole('heading', { name: 'Shop search' })).toBeDefined();
  expect(screen.getByLabelText('Search')).toHaveProperty('value', '');
});

it('ends with the sho results under the query shoe for the Bad last-response-wins variant', async () => {
  render(<App />);
  goTo('#/lesson/b19');
  await screen.findByRole('heading', { name: 'Shop search' });
  expect(screen.getByLabelText('Search')).toHaveProperty('value', '');

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: last response wins' }));
  // The variant asks a prediction first; turn Predict first off so this test
  // can go straight to the demo it checks.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;
  // The new session renders in a microtask, so wait for the demo's own heading
  // before touching its select and input.
  expect(await within(demoRoot).findByRole('heading', { name: 'Shop search' })).toBeDefined();

  fireEvent.change(within(demoRoot).getByLabelText('Delays'), {
    target: { value: 'first-slower' },
  });
  typeSearch(demoRoot, 'sho');
  typeSearch(demoRoot, 'shoe');

  // The slow answer for "sho" arrives last and overwrites the shoe results.
  expect(await within(demoRoot).findByText('Shoe brush', {}, { timeout: 3000 })).toBeTruthy();
  expect(within(demoRoot).getByLabelText('Search')).toHaveProperty('value', 'shoe');
  expect(within(demoRoot).getByText('Results for "shoe"')).toBeDefined();
  expect(within(demoRoot).queryByText('Shoe rack')).toBeNull();
});

it('finds the spinner-never-stops entry by searching the Field Guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Spinner never stops' },
  });

  const link = screen.getByRole('link', { name: 'Spinner never stops' });
  expect(link.getAttribute('href')).toBe('#/field-guide/spinner-never-stops');
});

it('asks a prediction before the last-response-wins demo and marks the right choice correct', () => {
  render(<App />);
  goTo('#/lesson/b19');

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: last response wins' }));

  expect(screen.getByText(/When both answers have arrived/)).toBeDefined();
  fireEvent.click(screen.getByRole('radio', { name: 'Results for "sho"' }));

  const result = document.querySelector('.variant-prediction-result') as HTMLElement;
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain('the older "sho" answer arrive last');
});
