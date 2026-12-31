// The four b18 variants in one place: the lesson page and the "Clock runs
// faster" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './Clock.good.tsx?raw';
import lateUpdateSource from './late-update-after-unmount.bad.tsx?raw';
import noIntervalCleanupSource from './no-interval-cleanup.bad.tsx?raw';
import resizeListenersSource from './resize-listeners-pile-up.bad.tsx?raw';
import { Clock as GoodClock } from './Clock.good';
import { Clock as LateUpdateClock } from './late-update-after-unmount.bad';
import { Clock as NoIntervalCleanupClock } from './no-interval-cleanup.bad';
import { Clock as ResizeListenersClock } from './resize-listeners-pile-up.bad';

export const goodClockVariant: Variant = {
  id: 'good',
  label: 'with cleanup',
  kind: 'good',
  summary:
    'The clock ticks once per second, and its timer, window resize listener and request are all stopped when Unmount removes the component, because each effect returns the cleanup that stops it.',
  needsStrictMode: true,
  Demo: GoodClock,
  source: goodSource,
  prediction: {
    question: "With StrictMode on, which order do the clock's effect lines show when the demo mounts?",
    choices: ['setup, cleanup, setup', 'setup, setup', 'cleanup, setup'],
    answer: 0,
    explain:
      'In development StrictMode mounts the effects, runs their cleanups and mounts them again: setup, cleanup, setup. The Timeline marks the second run as dev-only.',
  },
  highlights: [
    {
      lines: [28, 28],
      note: 'cleanup: clear the interval before the effect runs again or the component unmounts',
    },
    {
      lines: [35, 35],
      note: 'cleanup: remove the same listener function that was added',
    },
    {
      lines: [49, 49],
      note: 'cleanup: abort the request, so a late response cannot call setState',
    },
  ],
};

export const noIntervalCleanupVariant: Variant = {
  id: 'bad-no-interval-cleanup',
  label: 'no interval cleanup',
  kind: 'bad',
  summary:
    'No mount ever clears its interval, so the State & leaks panel lists it as a leak after Unmount. With StrictMode on, the clock also ticks twice as fast, because the extra setup puts a second interval on it.',
  Demo: NoIntervalCleanupClock,
  source: noIntervalCleanupSource,
};

export const resizeListenersVariant: Variant = {
  id: 'bad-resize-listeners',
  label: 'resize listeners pile up',
  kind: 'bad',
  summary:
    'Every mount adds another window resize listener that is never removed, so one resize runs all of them and the State & leaks panel lists them as leaks after Unmount.',
  Demo: ResizeListenersClock,
  source: resizeListenersSource,
};

export const lateUpdateVariant: Variant = {
  id: 'bad-late-update',
  label: 'late update after unmount',
  kind: 'bad',
  summary:
    'Unmounting while the lap labels load lets the request finish later and write the labels to a component that is gone, so a setState line appears after the unmount line in the Timeline.',
  Demo: LateUpdateClock,
  source: lateUpdateSource,
};

export const b18Variants: Variant[] = [
  goodClockVariant,
  noIntervalCleanupVariant,
  resizeListenersVariant,
  lateUpdateVariant,
];
