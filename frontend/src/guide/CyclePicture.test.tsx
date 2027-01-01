// The moving picture of the guide page (docs/architecture/usability-spec.md
// section 5.2): what changes at which step, and Play / Pause through the page.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { CycleStepId } from '../engine/cycle';
import { CYCLE_STEPS } from '../engine/cycle';
import { STEP_MS } from '../visuals/ScenePlayer';
import { ReactCyclePage } from './ReactCyclePage';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const changes = vi.fn();

// Stands in for the app shell, which keeps the step in the URL.
function Shell({ start = 'trigger' }: { start?: CycleStepId }) {
  const [step, setStep] = useState<CycleStepId>(start);
  return (
    <ReactCyclePage
      step={step}
      onStepChange={(next) => {
        changes(next);
        setStep(next);
      }}
    />
  );
}

function player(): HTMLElement {
  return screen.getByRole('group', { name: /^Animation:/ });
}

function wait(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

// The visible words in the drawing, without the names of the stations.
function drawn(): string[] {
  const titles = CYCLE_STEPS.map((step) => step.title);
  return [...player().querySelectorAll('svg text')]
    .filter((text) => !text.closest('.is-hidden'))
    .map((text) => text.textContent ?? '')
    .filter((text) => text !== '' && !titles.includes(text));
}

it.each<[CycleStepId, string[], string[]]>([
  ['trigger', ['count: 0', 'next: 1', '<b>0</b>', '0', 'timer for 0'], ['timer for 1', 'drawn']],
  ['render', ['count: 1', 'plan: 1', '<b>0</b>', '0', 'timer for 0'], ['timer for 1', 'drawn']],
  ['commit', ['count: 1', 'plan: 1', '<b>1</b>', '0', 'timer for 0'], ['timer for 1', 'drawn']],
  ['paint', ['count: 1', '<b>1</b>', '1', 'drawn', 'timer for 0'], ['timer for 1', 'plan: 1']],
  ['effects', ['count: 1', '<b>1</b>', '1', '0: stopped', 'timer for 1'], ['timer for 0', 'drawn']],
])('draws what is true at %s', (step, shown, notShown) => {
  render(<Shell start={step} />);
  const words = drawn();
  expect(words).toEqual(expect.arrayContaining(shown));
  for (const word of notShown) {
    expect(words).not.toContain(word);
  }
  expect(within(player()).getByRole('img').getAttribute('aria-labelledby')).toBe(
    player().querySelector('.scene-caption')?.id,
  );
});

it('says that layout effects run before the paint', () => {
  render(<Shell start="commit" />);
  expect(player().querySelector('.scene-caption')?.textContent).toContain(
    'useLayoutEffect runs in this step too, before the paint',
  );
});

it('is paused at the start, then plays to the last step and stops', () => {
  changes.mockClear();
  render(<Shell />);
  wait(STEP_MS.normal * 3);
  expect(changes).not.toHaveBeenCalled();

  fireEvent.click(within(player()).getByRole('button', { name: 'Play' }));
  expect(player().querySelector('[aria-live]')?.getAttribute('aria-live')).toBe('off');
  for (let count = 1; count < CYCLE_STEPS.length; count += 1) {
    wait(STEP_MS.normal);
  }
  expect(changes.mock.calls.flat()).toEqual(['render', 'commit', 'paint', 'effects']);
  wait(STEP_MS.normal * 3);
  expect(changes).toHaveBeenCalledTimes(4);

  fireEvent.click(within(player()).getByRole('button', { name: 'Play again' }));
  expect(changes).toHaveBeenLastCalledWith('trigger');
  wait(STEP_MS.normal);
  expect(changes).toHaveBeenLastCalledWith('render');
});

it('stops with Pause, with a choice by hand, and when the page goes away', () => {
  changes.mockClear();
  const { unmount } = render(<Shell />);
  const press = (name: string) =>
    fireEvent.click(within(player()).getByRole('button', { name }));

  press('Play');
  press('Pause');
  wait(STEP_MS.normal * 2);
  expect(changes).not.toHaveBeenCalled();

  press('Play');
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  wait(STEP_MS.normal * 2);
  expect(changes.mock.calls.flat()).toEqual(['render']);
  expect(within(player()).getByRole('button', { name: 'Play' })).toBeDefined();

  press('Play');
  unmount();
  wait(STEP_MS.normal * 2);
  expect(changes).toHaveBeenCalledTimes(1);
});
