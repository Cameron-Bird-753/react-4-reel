// The four b17 variants in one place: the lesson page and the
// `effect-runs-every-render` and `effect-uses-old-value` Field Guide entries
// reuse these Good and Bad components (docs/architecture/lesson-spec.md
// section 2; lessons-m7-spec.md section b17).
import type { Variant } from '../../../engine/types';
import goodSource from './StepClock.good.tsx?raw';
import noDepsSource from './no-deps-array.bad.tsx?raw';
import missingDepSource from './missing-dep.bad.tsx?raw';
import objectInDepsSource from './object-in-deps.bad.tsx?raw';
import { StepClock } from './StepClock.good';
import { NoDepsArrayClock } from './no-deps-array.bad';
import { MissingDepClock } from './missing-dep.bad';
import { ObjectInDepsClock } from './object-in-deps.bad';

export const goodStepClockVariant: Variant = {
  id: 'good',
  label: 'step in the dependency array',
  kind: 'good',
  summary:
    'The clock restarts its interval only when the step changes, because the effect lists step in its dependency array. The effect run count stays the same while the clock ticks and goes up once when the step changes.',
  Demo: StepClock,
  source: goodSource,
  highlights: [
    {
      lines: [21, 21],
      note: 'the settings object is created inside the effect, so a new object on every run is not a dependency',
    },
    {
      lines: [24, 27],
      note: 'the interval reads settings.step and the cleanup stops it before the next run',
    },
    {
      lines: [30, 30],
      note: 'step is the only value from outside the effect that it reads, so it is the only dependency',
    },
    {
      lines: [36, 36],
      note: 'the effect run count the learner watches while the clock ticks',
    },
  ],
};

export const noDepsArrayVariant: Variant = {
  id: 'bad-no-deps-array',
  label: 'no dependency array',
  kind: 'bad',
  summary:
    'The effect has no dependency array, so React runs it after every render. Each tick renders the clock again and the effect runs again: the run count grows every second instead of staying at its mount value.',
  Demo: NoDepsArrayClock,
  source: noDepsSource,
  prediction: {
    question: 'While the clock ticks once a second, what happens to "Effect runs so far"?',
    choices: [
      'It stays at its mount value',
      'It grows by one every second',
      'It grows only when the step changes',
    ],
    answer: 1,
    explain:
      'Without a dependency array the effect runs after every render. Each tick renders the clock and runs the effect again, so the count climbs every second.',
  },
  highlights: [
    {
      lines: [15, 15],
      note: 'the run counter grows on every effect run',
    },
    {
      lines: [17, 20],
      note: 'each run starts a new interval; the cleanup stops the previous one',
    },
    {
      lines: [24, 24],
      note: 'the bug: no dependency array, so React runs the effect after every render',
    },
  ],
};

export const missingDepVariant: Variant = {
  id: 'bad-missing-dep',
  label: 'missing dependency',
  kind: 'bad',
  summary:
    'The effect reads step but lists it nowhere, so the interval keeps the value from the first render. After choosing 5 s the clock still ticks every second and adds 1; the panel shows the stale value the effect still uses.',
  Demo: MissingDepClock,
  source: missingDepSource,
  highlights: [
    {
      lines: [21, 24],
      note: 'the interval and its callback read step, but the effect does not depend on it',
    },
    {
      lines: [27, 27],
      note: 'the bug: an empty dependency array tells React the effect never has to run again; the exhaustive-deps rule would flag the missing step',
    },
  ],
};

export const objectInDepsVariant: Variant = {
  id: 'bad-object-in-deps',
  label: 'object in the dependency array',
  kind: 'bad',
  summary:
    'The options object is built in render and listed in the deps, so it is a new dependency on every render. The effect sets state, which renders again with another new object: an endless loop, stopped here after 50 runs.',
  Demo: ObjectInDepsClock,
  source: objectInDepsSource,
  highlights: [
    {
      lines: [18, 18],
      note: 'the bug: options is a new object on every render, even when step is the same',
    },
    {
      lines: [23, 27],
      note: 'the effect sets state and depends on the always-new options object, so each run schedules the next render',
    },
    {
      lines: [50, 50],
      note: 'the guard stops the loop after 50 runs so the demo can still be read',
    },
  ],
};

export const b17Variants: Variant[] = [
  goodStepClockVariant,
  noDepsArrayVariant,
  missingDepVariant,
  objectInDepsVariant,
];
