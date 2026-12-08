// Demo tests for lesson b17 (docs/architecture/lesson-spec.md section 5 and
// lessons-m7-spec.md section b17 Tests, with fake timers): the Good effect run
// count stays at its mount value while the clock ticks and changes when the
// step changes; the no-deps effect runs again with every tick; the missing-dep
// clock still adds 1 after choosing 5 s; the object-in-deps demo stops itself
// after 50 runs.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { resetUiPrefs } from '../../../app/uiPrefs';
import { labBus } from '../../../lab/bus';
import { labResources } from '../../../lab/resources';
import { labValues } from '../../../lab/values';
import { DemoLab } from '../../../panels/DemoLab';
import {
  b17Variants,
  goodStepClockVariant,
  missingDepVariant,
  noDepsArrayVariant,
  objectInDepsVariant,
} from './variants';

const CONTROLS = ['mount', 'strict', 'step'] as const;

beforeEach(() => {
  // Only the timers are faked: the bus and DemoLab start their work in
  // microtasks, which stay real.
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
  });
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // DemoLab's teardown is a microtask; finish it while the fake timers are
  // still installed so the tracker restores the functions it captured.
  await flushMicrotasks();
  vi.clearAllTimers();
  vi.useRealTimers();
  labBus.clear();
  labValues.clear();
  labResources.clear();
  // No global test setup: this file renders DemoLabs and relies on the
  // StrictMode default, so reset the store and storage here.
  resetUiPrefs();
  window.localStorage.clear();
});

async function flushMicrotasks(): Promise<void> {
  await act(async () => {
    for (let turn = 0; turn < 10; turn += 1) {
      await Promise.resolve();
    }
  });
}

function renderDemo(Demo: (typeof b17Variants)[number]['Demo']) {
  return render(<DemoLab Demo={Demo} controls={[...CONTROLS]} />);
}

function effectRunsOnBus(comp: string): number {
  return labBus
    .getEvents()
    .filter((event) => event.kind === 'effect-run' && event.comp === comp).length;
}

function goodRuns(): number {
  const text = screen.getByText(/^Effect runs: \d+$/).textContent ?? '';
  return Number(text.replace('Effect runs: ', ''));
}

it('renders every b17 variant in DemoLab', async () => {
  for (const variant of b17Variants) {
    const view = renderDemo(variant.Demo);
    await flushMicrotasks();

    expect(screen.getByRole('heading', { level: 3 })).toBeDefined();

    view.unmount();
    await flushMicrotasks();
  }
});

it('the Good clock keeps its effect run count while ticking and reruns when the step changes', async () => {
  renderDemo(goodStepClockVariant.Demo);
  await flushMicrotasks();

  const mountRuns = goodRuns();
  expect(mountRuns).toBeGreaterThanOrEqual(1);
  expect(screen.getByText('Clock: 0 s')).toBeDefined();

  // Ticks render the clock, but step did not change, so the effect does not run.
  await act(async () => {
    vi.advanceTimersByTime(3000);
  });
  expect(screen.getByText('Clock: 3 s')).toBeDefined();
  expect(goodRuns()).toBe(mountRuns);

  // A step change is in the dependency array: the effect runs once more and
  // the new interval adds 5 s per tick.
  fireEvent.change(screen.getByLabelText('Tick every'), { target: { value: '5' } });
  await flushMicrotasks();
  expect(goodRuns()).toBe(mountRuns + 1);

  await act(async () => {
    vi.advanceTimersByTime(5000);
  });
  expect(screen.getByText('Clock: 8 s')).toBeDefined();
  expect(goodRuns()).toBe(mountRuns + 1);
});

it('the no-deps variant runs the effect again with every tick', async () => {
  renderDemo(noDepsArrayVariant.Demo);
  await flushMicrotasks();

  const mountRuns = effectRunsOnBus('NoDepsArrayClock');
  expect(mountRuns).toBeGreaterThanOrEqual(1);

  await act(async () => {
    vi.advanceTimersByTime(3000);
  });

  // Each tick renders the clock, and every render runs the effect again.
  expect(effectRunsOnBus('NoDepsArrayClock')).toBeGreaterThan(mountRuns);
  expect(screen.getByText('Clock: 3 s')).toBeDefined();

  // The on-screen count has grown too: it is read on the next tick's render.
  const shown = screen.getByText(/^Effect runs so far: \d+$/).textContent ?? '';
  expect(Number(shown.replace('Effect runs so far: ', ''))).toBeGreaterThan(0);
});

it('the missing-dep clock still adds 1 after choosing 5 s', async () => {
  renderDemo(missingDepVariant.Demo);
  await flushMicrotasks();
  expect(screen.getByText('Effect still adds: 1 s')).toBeDefined();

  fireEvent.change(screen.getByLabelText('Tick every'), { target: { value: '5' } });
  await flushMicrotasks();
  expect(screen.getByText('Tick every: 5 s')).toBeDefined();

  // The old 1 s interval keeps running and keeps the stale step: three ticks
  // add 3 s, not 15 s.
  await act(async () => {
    vi.advanceTimersByTime(3000);
  });
  expect(screen.getByText('Clock: 3 s')).toBeDefined();
  expect(screen.getByText('Effect still adds: 1 s')).toBeDefined();
  // StrictMode is off by default, so the effect runs once on mount; the
  // missing step is still the bug.
  expect(effectRunsOnBus('MissingDepClock')).toBe(1);
});

it('the object-in-deps demo shows the stop message after 50 runs', async () => {
  renderDemo(objectInDepsVariant.Demo);
  await flushMicrotasks();

  expect(screen.getByText('Stopped after 50 runs (endless loop)')).toBeDefined();
  expect(screen.getByText('Effect runs: 50')).toBeDefined();
});
