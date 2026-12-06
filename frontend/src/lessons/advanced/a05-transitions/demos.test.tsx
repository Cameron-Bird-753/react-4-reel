// Demo tests for lesson a05 (docs/architecture/lessons-m15-spec.md section a05
// Tests): the Good filter shows each character immediately and the list catches
// up behind it, and the Bad blocking filter reports a higher input delay than
// the Good variant. `chart-work` is replaced with counters here: `now` returns
// a fake clock and `burnChartWork` advances it by ten "milliseconds" per row,
// so the delay assertions are deterministic and never wait on the busy loop
// (section 0 "Heavy work"). The render-count tests mount the demos directly,
// without DemoLab's StrictMode, because StrictMode runs every render twice in
// development; the first test mounts every variant in DemoLab, so the demos
// also prove they work inside the lesson engine.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a05Variants,
  blockingFilterVariant,
  goodFilterVariant,
  transitionForInputVariant,
} from './variants';

vi.mock('./chart-work', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./chart-work')>();
  let clock = 0;
  return {
    ...actual,
    now: () => clock,
    // Replace the whole heavy build, not only the loop: the real build closes
    // over the loop's local binding, so a counter must advance the fake clock
    // for the same rows the browser would process.
    buildChartRows: (filter: string, tab: 'latency' | 'throughput') => {
      clock += actual.CHART_ROWS * 10;
      return actual.chartRowsFor(filter, tab);
    },
  };
});

const CONTROLS = ['mount', 'strict'] as const;

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
});

function renderDemo(Demo: (typeof a05Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

// The delay line is plain text on screen, so the test reads what the learner
// reads instead of inspecting an internal value.
function inputDelayMs(): number {
  const text = screen.getByText(/^Input delay: /).textContent ?? '';
  const match = text.match(/(\d+(?:\.\d+)?) ms/);
  expect(match, `no delay in "${text}"`).not.toBeNull();
  return match ? Number(match[1]) : Number.NaN;
}

it('renders every a05 variant in DemoLab', async () => {
  for (const variant of a05Variants) {
    const view = renderDemo(variant.Demo);
    await screen.findByRole('heading', { level: 3 });

    view.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good filter updates the input at once and the list catches up', async () => {
  const GoodDemo = goodFilterVariant.Demo;
  render(<GoodDemo />);

  const input = screen.getByRole('searchbox', { name: 'Filter chart rows' });
  fireEvent.change(input, { target: { value: 'lat' } });

  // The urgent value is in the box immediately.
  expect((input as HTMLInputElement).value).toBe('lat');
  // The deferred list was still showing every row, then catches up.
  await waitFor(() => expect(screen.queryByText('Ingest: 20')).toBeNull());
  expect(screen.getByText('Latency: 26')).toBeDefined();
  expect(screen.getByText('Showing 1 of 12 chart rows.')).toBeDefined();
  // With the chart behind a deferred value, the input commit is not delayed.
  expect(inputDelayMs()).toBe(0);
});

it('the Good tab switch runs in a transition and shows the new chart', async () => {
  const GoodDemo = goodFilterVariant.Demo;
  render(<GoodDemo />);

  fireEvent.click(screen.getByRole('button', { name: 'Show Throughput' }));

  await waitFor(() =>
    expect(screen.getByText('Chart tab: throughput')).toBeDefined(),
  );
  expect(screen.getByText('Latency: 66')).toBeDefined();
});

it('the blocking filter reports a higher input delay than the Good filter', () => {
  const GoodDemo = goodFilterVariant.Demo;
  const goodView = render(<GoodDemo />);
  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter chart rows' }), {
    target: { value: 'lat' },
  });
  const goodDelay = inputDelayMs();
  goodView.unmount();

  const BadDemo = blockingFilterVariant.Demo;
  render(<BadDemo />);
  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter chart rows' }), {
    target: { value: 'lat' },
  });
  const badDelay = inputDelayMs();

  // A counter-based clock: the Bad render always processes 12 rows at 10 ms
  // each before the input commits; the Good render defers that work.
  expect(badDelay).toBeGreaterThan(goodDelay);
  expect(badDelay).toBeGreaterThan(5);
});

it('the transition-for-input demo delivers the keystroke before the box catches up', async () => {
  const BadDemo = transitionForInputVariant.Demo;
  render(<BadDemo />);

  const input = screen.getByRole('searchbox', { name: 'Filter chart rows' });
  fireEvent.change(input, { target: { value: 'lat' } });

  // The urgent count has moved; the transition then commits the text.
  expect(screen.getByText('Keystrokes delivered: 1')).toBeDefined();
  await waitFor(() => expect((input as HTMLInputElement).value).toBe('lat'));
  await waitFor(() => expect(screen.getByText('Latency: 26')).toBeDefined());
});
