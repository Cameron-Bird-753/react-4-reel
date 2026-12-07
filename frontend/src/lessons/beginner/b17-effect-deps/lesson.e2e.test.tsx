// End-to-end test for lesson b17 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m7-spec.md section 0):
// the lesson page shows the title, the four variants, the summary box and the
// seven sections; with the Bad missing-dep variant and 5 s chosen, the clock
// still adds 1 per tick; the effects-sync concept page and the two new Field
// Guide entries are reachable.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../../../app/App';
import { labBus } from '../../../lab/bus';
import { labResources } from '../../../lab/resources';
import { labValues } from '../../../lab/values';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

async function flushMicrotasks(): Promise<void> {
  await act(async () => {
    for (let turn = 0; turn < 12; turn += 1) {
      await Promise.resolve();
    }
  });
}

beforeEach(() => {
  // Only the timers are faked: the router, the bus and DemoLab work in
  // microtasks, which stay real.
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
  });
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; finish its teardown microtask while the fake
  // timers are still installed so the tracker restores what it captured.
  await flushMicrotasks();
  vi.clearAllTimers();
  vi.useRealTimers();
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

it('shows the title, four variants, the summary box and the seven sections at #/lesson/b17', async () => {
  render(<App />);
  goTo('#/lesson/b17');
  await flushMicrotasks();

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'useEffect 1: mount and dependencies',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(4);
  expect(
    screen.getByRole('radio', { name: 'Good: step in the dependency array' }),
  ).toHaveProperty('checked', true);
  expect(screen.getByRole('radio', { name: 'Bad: no dependency array' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: missing dependency' })).toBeDefined();
  expect(screen.getByRole('radio', { name: 'Bad: object in the dependency array' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The clock restarts its interval only when the step changes/),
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

  // The Good demo has mounted and shows its step clock.
  expect(screen.getByRole('heading', { name: 'Step clock' })).toBeDefined();
  expect(screen.getByText('Clock: 0 s')).toBeDefined();
});

it('the missing-dep variant still adds 1 per tick after choosing 5 s', async () => {
  render(<App />);
  goTo('#/lesson/b17');
  await flushMicrotasks();
  expect(screen.getByText('Clock: 0 s')).toBeDefined();

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: missing dependency' }));
  await flushMicrotasks();

  // A variant switch starts a new DemoLab session; read the demo from its new
  // root only.
  const demoRoot = document.querySelector('.demo-root') as HTMLElement;
  expect(demoRoot).not.toBeNull();
  expect(demoRoot).not.toBe(firstRoot);
  expect(within(demoRoot).getByRole('heading', { name: 'Missing dependency' })).toBeDefined();

  fireEvent.change(within(demoRoot).getByLabelText('Tick every'), {
    target: { value: '5' },
  });
  await flushMicrotasks();
  expect(within(demoRoot).getByText('Tick every: 5 s')).toBeDefined();

  // The wrong result: the select says 5 s, but the old 1 s interval keeps
  // adding 1, so after 3 seconds the clock says 3 s, not 0.
  await act(async () => {
    vi.advanceTimersByTime(3000);
  });

  expect(within(demoRoot).getByText('Clock: 3 s')).toBeDefined();
  expect(within(demoRoot).getByText('Effect still adds: 1 s')).toBeDefined();
});

it('shows the effects-sync concept card at #/concepts/effects-sync', async () => {
  render(<App />);
  goTo('#/concepts/effects-sync');
  await flushMicrotasks();

  expect(screen.getByRole('heading', { level: 1, name: 'Effects synchronise' })).toBeDefined();
  for (const section of ['Plain', 'Technical', 'Visual', 'Lessons']) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }
  expect(
    screen.getByRole('link', { name: 'b17: useEffect 1: mount and dependencies' }),
  ).toBeDefined();
});

it('finds the two new b17 effects entries by searching the Field Guide', async () => {
  render(<App />);
  goTo('#/field-guide');
  await flushMicrotasks();

  const search = screen.getByRole('searchbox', { name: 'Search' });
  fireEvent.change(search, { target: { value: 'Effect runs on every render' } });
  expect(
    screen
      .getByRole('link', { name: 'Effect runs on every render' })
      .getAttribute('href'),
  ).toBe('#/field-guide/effect-runs-every-render');

  fireEvent.change(search, { target: { value: 'Effect uses an old value' } });
  expect(
    screen.getByRole('link', { name: 'Effect uses an old value' }).getAttribute('href'),
  ).toBe('#/field-guide/effect-uses-old-value');
});

it('asks a prediction before the no-dependency-array demo and marks the right choice correct', async () => {
  render(<App />);
  goTo('#/lesson/b17');
  await flushMicrotasks();

  fireEvent.click(screen.getByRole('radio', { name: 'Bad: no dependency array' }));
  await flushMicrotasks();

  expect(screen.getByText(/what happens to "Effect runs so far"/)).toBeDefined();
  fireEvent.click(screen.getByRole('radio', { name: 'It grows by one every second' }));

  const result = document.querySelector('.variant-prediction-result') as HTMLElement;
  expect(result.textContent).toContain('Correct');
  expect(result.textContent).toContain('runs the effect again');
});
