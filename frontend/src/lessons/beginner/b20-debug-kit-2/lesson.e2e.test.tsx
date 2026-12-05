// End-to-end test for lesson b20 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the two variants, the summary box, the seven
// sections and the Bug hunt list; with the Bad six-seeded-bugs variant, two adds
// leave the header and the Cart panel disagreeing; a Field Guide search finds the
// two new b20 entries.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../../../lab/settings';

const realSetInterval = globalThis.setInterval;
// The Bad demo's clock interval has no cleanup on purpose. Record every interval
// so the test can stop the leak after it has proved the bug.
let intervalHandles: Array<ReturnType<typeof setInterval>> = [];

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

beforeEach(() => {
  labSettings.set({ networkDelayMs: 0 });
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  intervalHandles = [];
  globalThis.setInterval = ((...args: Parameters<typeof realSetInterval>) => {
    const handle = realSetInterval(...args);
    intervalHandles.push(handle);
    return handle;
  }) as typeof setInterval;
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask before the
  // next test starts its session.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  for (const handle of intervalHandles) {
    clearInterval(handle);
  }
  intervalHandles = [];
  globalThis.setInterval = realSetInterval;
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

it('shows the title, two variants, the summary box, the seven sections and the Bug hunt at #/lesson/b20', async () => {
  render(<App />);
  goTo('#/lesson/b20');

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Debug kit 2 and beginner capstone',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: mini shop' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: six seeded bugs' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/the clock stops on unmount/)).toBeDefined();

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

  // The Bug hunt list hides the six answers.
  expect(screen.getByText('1. The clock keeps ticking (b18)')).toBeDefined();
  expect(screen.getByText('6. The discount disappears (b11)')).toBeDefined();

  // The Good demo has mounted and shows its clock, notes and search.
  expect(await screen.findByRole('heading', { name: 'Mini shop' })).toBeDefined();
  expect(screen.getByText(/Clock: \d+ s/)).toBeDefined();
  expect(screen.getByLabelText('Search')).toHaveProperty('value', '');
});

it('leaves the header and the Cart panel disagreeing after two adds in the Bad variant', async () => {
  render(<App />);
  goTo('#/lesson/b20');
  await screen.findByRole('heading', { name: 'Mini shop' });

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: six seeded bugs' }));

  // A variant switch starts a new DemoLab session; read the new root only.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;
  expect(await within(demoRoot).findByRole('heading', { name: 'Mini shop' })).toBeDefined();

  fireEvent.click(within(demoRoot).getByText('Add Dawn Watch to cart'));
  fireEvent.click(within(demoRoot).getByText('Add Dawn Watch to cart'));

  expect(within(demoRoot).getByText('Header cart: 0 items')).toBeDefined();
  expect(within(demoRoot).getByText('Cart panel: 2 items')).toBeDefined();
});

it('finds the two new b20 entries by searching the Field Guide', () => {
  render(<App />);
  goTo('#/field-guide');

  const search = screen.getByRole('searchbox', { name: 'Search' });
  fireEvent.change(search, {
    target: { value: 'Objects are not valid as a React child' },
  });
  expect(
    screen
      .getByRole('link', { name: 'Objects are not valid as a React child' })
      .getAttribute('href'),
  ).toBe('#/field-guide/objects-not-valid-child');

  fireEvent.change(search, { target: { value: 'Too many re-renders' } });
  expect(
    screen.getByRole('link', { name: 'Too many re-renders' }).getAttribute('href'),
  ).toBe('#/field-guide/too-many-re-renders');
});
