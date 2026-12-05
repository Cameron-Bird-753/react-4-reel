import { expect, it } from 'vitest';
import type { TraceEvent } from '../lab/bus';
import { eventText } from './eventText';

const at = { seq: 1, t: 12 };
const clock = { comp: 'Clock', instance: 1 };

it('renders a render line, with the instance label only for later instances', () => {
  expect(eventText({ ...at, kind: 'render', ...clock })).toBe('render Clock');
  expect(eventText({ ...at, kind: 'render', comp: 'Clock', instance: 2 })).toBe('render Clock (2)');
});

it('renders every commit phase', () => {
  expect(eventText({ ...at, kind: 'commit', phase: 'mount' })).toBe('commit (mount)');
  expect(eventText({ ...at, kind: 'commit', phase: 'update' })).toBe('commit (update)');
  expect(eventText({ ...at, kind: 'commit', phase: 'nested-update' })).toBe(
    'commit (nested-update)',
  );
});

it('renders the effect-run dependency shapes and the layout prefix', () => {
  expect(
    eventText({ ...at, kind: 'effect-run', effect: 1, layout: false, deps: 'mount', ...clock }),
  ).toBe('effect run Clock#1 (first run)');
  expect(
    eventText({ ...at, kind: 'effect-run', effect: 2, layout: false, deps: 'none', ...clock }),
  ).toBe('effect run Clock#2 (no deps array)');
  expect(
    eventText({ ...at, kind: 'effect-run', effect: 1, layout: false, deps: [0, 2], ...clock }),
  ).toBe('effect run Clock#1 (deps changed: 0, 2)');
  expect(
    eventText({ ...at, kind: 'effect-run', effect: 1, layout: true, deps: 'mount', ...clock }),
  ).toBe('layout effect run Clock#1 (first run)');
});

it('renders cleanup lines with the layout prefix', () => {
  expect(eventText({ ...at, kind: 'cleanup', effect: 1, layout: false, ...clock })).toBe(
    'cleanup Clock#1',
  );
  expect(eventText({ ...at, kind: 'cleanup', effect: 2, layout: true, ...clock })).toBe(
    'layout cleanup Clock#2',
  );
});

it('renders an unmount line', () => {
  expect(eventText({ ...at, kind: 'unmount', ...clock })).toBe('unmount Clock');
});

it('renders set-state lines, including the function-updater marker', () => {
  expect(
    eventText({ ...at, kind: 'set-state', hook: 1, from: 3, to: 4, ...clock }),
  ).toBe('setState Clock hook 1 (3 -> 4)');
  expect(
    eventText({ ...at, kind: 'set-state', hook: 2, from: 1, to: 'updater fn', ...clock }),
  ).toBe('setState Clock hook 2 (1 -> updater fn)');
  expect(
    eventText({ ...at, kind: 'set-state', hook: 1, from: 'a', to: 'b', ...clock }),
  ).toBe('setState Clock hook 1 ("a" -> "b")');
});

it('renders dispatch lines with the action as compact JSON', () => {
  expect(
    eventText({ ...at, kind: 'dispatch', hook: 2, action: { type: 'tick' }, ...clock }),
  ).toBe('dispatch Clock hook 2 ({"type":"tick"})');
});

it('renders resource-start lines with and without an owner', () => {
  expect(
    eventText({
      ...at,
      kind: 'resource-start',
      id: 3,
      type: 'interval',
      label: 'setInterval 1000 ms',
      owner: clock,
    }),
  ).toBe('start interval "setInterval 1000 ms" by Clock');
  expect(
    eventText({
      ...at,
      kind: 'resource-start',
      id: 4,
      type: 'listener',
      label: 'window resize listener',
      owner: null,
    }),
  ).toBe('start listener "window resize listener"');
});

it('names the stopped resource from its matching start event, with an id fallback', () => {
  const started: TraceEvent = {
    ...at,
    kind: 'resource-start',
    id: 4,
    type: 'interval',
    label: 'setInterval 1000 ms',
    owner: clock,
  };
  const stopped: TraceEvent = { ...at, kind: 'resource-stop', id: 4 };

  expect(eventText(stopped, [started, stopped])).toBe(
    'stop interval "setInterval 1000 ms" (resource 4)',
  );
  // The start line may have scrolled out of the list (or the cap).
  expect(eventText(stopped)).toBe('stop resource 4');
  expect(eventText({ ...at, kind: 'resource-stop', id: 9 }, [started])).toBe('stop resource 9');
});

it('marks dev-only re-runs in words', () => {
  expect(eventText({ ...at, kind: 'render', ...clock, devRerun: true })).toBe(
    'render Clock (dev-only re-run)',
  );
});

it('is typed against the bus event union', () => {
  // Compile-time check that a full event still fits; the values are incidental.
  const event: TraceEvent = { ...at, kind: 'render', ...clock };
  expect(eventText(event)).toBe('render Clock');
});
