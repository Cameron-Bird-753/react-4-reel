// End-to-end test for lesson a05 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m15-spec.md section
// a05): the lesson page shows the title, the three variants, the summary box
// and the seven sections; with the Bad "the blocking filter" variant, a
// keystroke reports a higher input delay than the Good summary says (the
// section's "E2E wrong result"); and the new Field Guide entry is found by a
// search. `chart-work` is replaced with counters, as in demos.test.tsx, so the
// delay comparison is deterministic and no test waits on the busy loop.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../../../app/App';
import { labValues } from '../../../lab/values';

vi.mock('./chart-work', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./chart-work')>();
  let clock = 0;
  return {
    ...actual,
    now: () => clock,
    buildChartRows: (filter: string, tab: 'latency' | 'throughput') => {
      clock += actual.CHART_ROWS * 10;
      return actual.chartRowsFor(filter, tab);
    },
  };
});

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

// The Good summary states the threshold the Bad variant has to beat.
const GOOD_DELAY_TEXT = /input delay meter stays under 5 ms/;

function delayMs(text: string): number {
  const match = text.match(/(\d+(?:\.\d+)?) ms/);
  return match ? Number(match[1]) : Number.NaN;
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

it('shows the title, three variants, the summary box and the seven sections at #/lesson/a05', async () => {
  render(<App />);
  goTo('#/lesson/a05');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Staying responsive with transitions' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: filter with useDeferredValue and useTransition' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: the blocking filter' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: transition for the input' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(GOOD_DELAY_TEXT)).toBeDefined();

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

  // The Good demo has mounted with its filter, delay meter and chart.
  expect(
    await screen.findByRole('heading', {
      name: 'Ops Dashboard: filter the heavy chart without blocking typing',
    }),
  ).toBeTruthy();
  expect(screen.getByRole('searchbox', { name: 'Filter chart rows' })).toBeDefined();
  expect(screen.getByText(/^Input delay: /)).toBeDefined();
  expect(screen.getByText('Chart tab: latency')).toBeDefined();
});

it('the blocking filter shows a higher input delay than the Good text says (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/a05');
  await screen.findByRole('heading', {
    name: 'Ops Dashboard: filter the heavy chart without blocking typing',
  });

  // The Good summary states the promise the Bad variant breaks.
  expect(screen.getByText(GOOD_DELAY_TEXT)).toBeDefined();

  const firstRoot = document.querySelector('.demo-root');
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: the blocking filter' }),
  );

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
      name: 'Ops Dashboard: the filter that renders the whole chart every keystroke',
    }),
  ).toBeTruthy();

  fireEvent.change(within(demoRoot).getByRole('searchbox', { name: 'Filter chart rows' }), {
    target: { value: 'lat' },
  });

  // The wrong result: the typed text committed only with the long chart
  // render, so the reported input delay is above the Good promise.
  const delayLine = within(demoRoot).getByText(/^Input delay: /);
  const badDelay = delayMs(delayLine.textContent ?? '');
  expect(badDelay).toBeGreaterThan(5);
  expect(within(demoRoot).getByText('Latency: 26')).toBeDefined();
});

it('finds the new Field Guide entry by searching "typing" on #/field-guide', () => {
  render(<App />);
  goTo('#/field-guide');

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'typing' },
  });

  const link = screen.getByRole('link', { name: 'Typing feels slow' });
  expect(link.getAttribute('href')).toBe('#/field-guide/typing-feels-slow');
});
