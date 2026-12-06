// The three a06 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m15-spec.md section a06): the Good
// dashboard that gives each widget group its own Suspense boundary, the Bad
// component that creates a new promise on every render and passes it to `use`,
// and the Bad page that wraps every widget in one boundary. The highlights mark
// the lines the lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './WidgetsSuspense.good.tsx?raw';
import promiseInRenderSource from './promise-in-render.bad.tsx?raw';
import oneBoundarySource from './one-boundary-for-all.bad.tsx?raw';
import { WidgetsSuspense } from './WidgetsSuspense.good';
import { PromiseInRender } from './promise-in-render.bad';
import { OneBoundaryForAll } from './one-boundary-for-all.bad';

export const goodSuspenseVariant: Variant = {
  id: 'good',
  label: 'one boundary per widget group',
  kind: 'good',
  summary:
    'The revenue widget appears as soon as its cached promise resolves, the slower latency widget keeps its own loading line, and the insights widget loads its code on demand. Each group has its own Suspense boundary, so a slow widget never hides a ready one.',
  Demo: WidgetsSuspense,
  source: goodSource,
  highlights: [
    {
      lines: [14, 14],
      note: 'the lazy widget: its module is fetched with a dynamic import only when it first renders',
    },
    {
      lines: [22, 31],
      note: 'each widget reads a cached promise with use; the retry reads the same promise instead of starting another request',
    },
    {
      lines: [51, 69],
      note: 'one Suspense boundary per widget group, each with the fallback for that group only',
    },
  ],
};

export const promiseInRenderVariant: Variant = {
  id: 'promise-in-render',
  label: 'a new promise on every render',
  kind: 'bad',
  summary:
    'The loading line keeps coming back: every render creates a new promise, so React suspends on new work and each retry starts the request again. The module-level guard stops the loop after ten requests and shows how many were started.',
  Demo: PromiseInRender,
  source: promiseInRenderSource,
  highlights: [
    {
      lines: [43, 57],
      note: 'the bug: nextPromise returns a fresh promise on every call, so a retry starts the request again',
    },
    {
      lines: [59, 60],
      note: 'use receives the new promise; when it resolves, the retry renders and creates another one',
    },
    {
      lines: [62, 68],
      note: 'the guard commits a stable result and shows the stop message, because the component never commits while it suspends',
    },
    {
      lines: [91, 93],
      note: 'the boundary keeps showing its fallback while each new promise is pending',
    },
  ],
};

export const oneBoundaryForAllVariant: Variant = {
  id: 'one-boundary-for-all',
  label: 'one boundary for the whole grid',
  kind: 'bad',
  summary:
    'The fast revenue widget is ready first, but nothing appears until the slow latency widget has arrived: one Suspense boundary treats both widgets as a single unit and shows the page-wide fallback for all of them.',
  Demo: OneBoundaryForAll,
  source: oneBoundarySource,
  highlights: [
    {
      lines: [42, 51],
      note: 'the bug: a single boundary wraps both groups, so the slowest child decides when everything appears',
    },
    {
      lines: [16, 23],
      note: 'the widgets read cached promises correctly; the boundary placement, not the promise, is the mistake',
    },
  ],
};

export const a06Variants: Variant[] = [
  goodSuspenseVariant,
  promiseInRenderVariant,
  oneBoundaryForAllVariant,
];
