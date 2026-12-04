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
  Demo: GoodClock,
  source: goodSource,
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
  Demo: NoIntervalCleanupClock,
  source: noIntervalCleanupSource,
};

export const resizeListenersVariant: Variant = {
  id: 'bad-resize-listeners',
  label: 'resize listeners pile up',
  kind: 'bad',
  Demo: ResizeListenersClock,
  source: resizeListenersSource,
};

export const lateUpdateVariant: Variant = {
  id: 'bad-late-update',
  label: 'late update after unmount',
  kind: 'bad',
  Demo: LateUpdateClock,
  source: lateUpdateSource,
};

export const b18Variants: Variant[] = [
  goodClockVariant,
  noIntervalCleanupVariant,
  resizeListenersVariant,
  lateUpdateVariant,
];
