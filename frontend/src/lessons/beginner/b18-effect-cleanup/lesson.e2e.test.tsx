// End-to-end test for lesson b18 through the app shell
// (docs/architecture/lesson-spec.md section 1): the lesson page shows the
// title, the four variants, the seven sections and the troubleshooting card;
// the no-interval-cleanup variant leaks after Unmount; the Field Guide search
// finds the matching entry.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { labBus } from '../../../lab/bus';

const originalSetTimeout = globalThis.setTimeout;
const realSetInterval = globalThis.setInterval;
let intervalHandles: Array<ReturnType<typeof setInterval>> = [];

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
  intervalHandles = [];
  globalThis.setInterval = ((...args: Parameters<typeof realSetInterval>) => {
    const handle = realSetInterval(...args);
    intervalHandles.push(handle);
    return handle;
  }) as typeof setInterval;
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; wait for its teardown microtask to restore
  // the patched globals before the next test.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  for (const handle of intervalHandles) {
    clearInterval(handle);
  }
  intervalHandles = [];
  globalThis.setInterval = realSetInterval;
});

it('shows title, four variants, seven sections and the troubleshooting card at #/lesson/b18', async () => {
  render(<App />);
  goTo('#/lesson/b18');
  // The Good variant asks a prediction first; turn it off so the clock mounts.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));

  expect(screen.getByRole('heading', { level: 1, name: 'useEffect 2: cleanup' })).toBeDefined();
  expect(within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio')).toHaveLength(4);
  expect(screen.getByRole('radio', { name: 'Good: with cleanup' })).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: no interval cleanup' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: resize listeners pile up' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: late update after unmount' })).toBeDefined();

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
  expect(
    screen.getByRole('heading', { level: 3, name: '7-step troubleshooting card' }),
  ).toBeDefined();

  // The Good demo has mounted and started its clock.
  expect(await screen.findByText(/Time: \d+ s/)).toBeTruthy();
});

it('shows the interval leak after selecting the Bad variant and Unmount', async () => {
  render(<App />);
  goTo('#/lesson/b18');
  // The Good variant asks a prediction first; turn it off so the clock mounts.
  fireEvent.click(screen.getByRole('checkbox', { name: 'Predict first' }));
  await screen.findByText(/Time: 0 s/);

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no interval cleanup' }));

  // A variant switch starts a new DemoLab session; wait for its new root and
  // for the new clock's interval before unmounting it.
  await waitFor(() => {
    const root = document.querySelector('.demo-root');
    expect(root).not.toBeNull();
    expect(root).not.toBe(firstRoot);
  });
  await waitFor(() =>
    expect(
      labBus.getEvents().some(
        (event) => event.kind === 'resource-start' && event.type === 'interval',
      ),
    ).toBe(true),
  );

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  expect(await screen.findByText(/demo is unmounted/i)).toBeTruthy();

  fireEvent.click(screen.getByRole('tab', { name: 'State & leaks' }));
  expect(await screen.findAllByText('LEAK: owner unmounted')).not.toHaveLength(0);
});

it('finds "Clock runs faster" by search on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Clock runs faster' },
  });

  const link = screen.getByRole('link', { name: 'Clock runs faster each time' });
  expect(link.getAttribute('href')).toBe('#/field-guide/clock-runs-faster');
});

it('asks a prediction before the Good clock demo and marks the right choice correct', async () => {
  render(<App />);
  goTo('#/lesson/b18');

  expect(screen.getByText(/which order do the clock's effect lines show/)).toBeDefined();
  fireEvent.click(screen.getByRole('radio', { name: 'setup, cleanup, setup' }));

  const result = document.querySelector('.variant-prediction-result') as HTMLElement;
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain('StrictMode mounts the effects');
  expect(await screen.findByText(/Time: \d+ s/)).toBeTruthy();
});
