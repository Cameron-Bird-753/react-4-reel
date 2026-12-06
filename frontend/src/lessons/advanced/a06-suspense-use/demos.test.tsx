// Demo tests for lesson a06 (docs/architecture/lessons-m15-spec.md section a06
// Tests): the Good grid shows fallbacks and then each widget content, the Bad
// promise-in-render demo reaches its guard message, and the Bad one-boundary
// demo keeps every widget hidden until the slowest one arrives. The slow
// network setting is fixed and larger than the act flush, so the fallbacks are
// still on screen when the first assert runs; the promise-in-render guard has
// its own short delay. `act` is awaited because a component that suspends
// schedules its retry after the act scope; without the await React warns that
// the suspended work was not awaited (React 19).
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { labValues } from '../../../lab/values';
import { labSettings, DEFAULT_NETWORK_DELAY_MS } from '../../../lab/settings';
import { DemoLab } from '../../../panels/DemoLab';
import {
  a06Variants,
  goodSuspenseVariant,
  oneBoundaryForAllVariant,
  promiseInRenderVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'slowNetwork'] as const;
// Larger than act's initial flush (about 50 ms), so the widget promises are
// still pending when the fallback assertion runs. The latency widget (and the
// one-boundary slow widget) adds 400 ms on top.
const TEST_DELAY_MS = 800;
const SLOW_WIDGET_MS = TEST_DELAY_MS + 400;

beforeEach(() => {
  labSettings.set({ networkDelayMs: TEST_DELAY_MS });
});

afterEach(async () => {
  cleanup();
  // DemoLab unmounts in a microtask; wait for it so the next test starts clean.
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
});

function renderDemo(Demo: (typeof a06Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

// Let the fakeApi timers of the pending widgets fire inside act, so React can
// retry the suspended subtree and commit the content.
async function resolvePendingWidgets(ms: number): Promise<void> {
  await act(async () => {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });
  });
}

it('renders the a06 Suspense demos in DemoLab', async () => {
  // The promise-in-render demo is covered directly by the guard test below:
  // its retry loop keeps a suspended render in the act queue, which DemoLab's
  // own root would report as an un-awaited act. The other two demos exercise
  // the lesson engine and StrictMode.
  for (const variant of a06Variants.filter(
    (candidate) => candidate.id !== 'promise-in-render',
  )) {
    let view: ReturnType<typeof renderDemo> | undefined;
    // DemoLab starts its own root in an effect; await the act so a suspended
    // demo schedules its retry inside the scope instead of after it.
    await act(async () => {
      view = renderDemo(variant.Demo);
    });
    await screen.findByRole('heading', { level: 3 });

    view?.unmount();
    await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  }
});

it('the Good grid shows fallbacks and then each widget content', async () => {
  const GoodDemo = goodSuspenseVariant.Demo;
  await act(async () => {
    render(<GoodDemo />);
  });

  // The cached promises are still pending, so the learner sees each group's
  // fallback; a slow group does not hide the groups that are ready.
  expect(screen.getByText('Loading the revenue widget...')).toBeDefined();
  expect(screen.getByText('Loading the latency widget...')).toBeDefined();

  await resolvePendingWidgets(SLOW_WIDGET_MS + 150);

  expect(screen.getByText(/Revenue: 42/)).toBeDefined();
  expect(screen.getByText(/P95 latency: 180/)).toBeDefined();
  expect(screen.getByText(/Insights widget, loaded on demand/)).toBeDefined();
  expect(screen.queryByText('Loading the revenue widget...')).toBeNull();
  expect(screen.queryByText('Loading the latency widget...')).toBeNull();
});

it('the promise-in-render demo reaches the guard message', async () => {
  const BadDemo = promiseInRenderVariant.Demo;
  await act(async () => {
    render(<BadDemo />);
  });

  // A fresh promise on every retry; the guard stops and commits a message.
  expect(
    await screen.findByText(/Stopped after 10 requests/, undefined, {
      timeout: 2000,
    }),
  ).toBeDefined();
  expect(screen.getByText('Requests started: 10')).toBeDefined();
});

it('the one-boundary demo hides every widget until the slowest arrives', async () => {
  const BadDemo = oneBoundaryForAllVariant.Demo;
  await act(async () => {
    render(<BadDemo />);
  });

  expect(screen.getByText('Loading the whole dashboard...')).toBeDefined();
  // The fast widget is not allowed to show on its own while its group's
  // single boundary waits for the slow widget.
  expect(screen.queryByText(/Revenue: 42/)).toBeNull();

  await resolvePendingWidgets(SLOW_WIDGET_MS + 150);

  expect(screen.getByText(/P95 latency: 180/)).toBeDefined();
  expect(screen.getByText(/Revenue: 42/)).toBeDefined();
  expect(screen.queryByText('Loading the whole dashboard...')).toBeNull();
});
