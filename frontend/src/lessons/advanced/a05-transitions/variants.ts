// The three a05 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m15-spec.md section a05): the Good
// chart filter that keeps the input urgent and defers the heavy list, the Bad
// filter that rebuilds the chart on every keystroke, and the Bad filter that
// puts the input's own state in a transition. The highlights mark the lines the
// lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './FilterChart.good.tsx?raw';
import blockingSource from './blocking-filter.bad.tsx?raw';
import transitionInputSource from './transition-for-input.bad.tsx?raw';
import { FilterChart } from './FilterChart.good';
import { BlockingFilter } from './blocking-filter.bad';
import { TransitionForInput } from './transition-for-input.bad';

export const goodFilterVariant: Variant = {
  id: 'good',
  label: 'filter with useDeferredValue and useTransition',
  kind: 'good',
  summary:
    'Type in the filter: the box changes at once and the input delay meter stays under 5 ms, while the chart list dims and catches up behind it. The tab switch uses a transition, so the old chart stays on screen with a pending line until the new one is ready.',
  Demo: FilterChart,
  source: goodSource,
  highlights: [
    {
      lines: [32, 35],
      note: 'the deferred value is the previous filter while the background render catches up; the comparison drives the dimming and "updating..." note',
    },
    {
      lines: [37, 42],
      note: 'the expensive chart work runs only when the deferred filter or the committed tab changes, so the urgent render reuses the last result',
    },
    {
      lines: [86, 102],
      note: 'the tab switch runs in a transition: isPending is true until the new chart commits, and the old one stays on screen meanwhile',
    },
    {
      lines: [44, 55],
      note: 'the delay meter: the keystroke to the commit that shows the typed character',
    },
  ],
};

export const blockingFilterVariant: Variant = {
  id: 'blocking-filter',
  label: 'the blocking filter',
  kind: 'bad',
  summary:
    'Type in the filter: each character waits for the whole chart list to be recomputed, and the input delay meter climbs on every keystroke. The input and the chart are committed together, so the box lags behind your fingers.',
  Demo: BlockingFilter,
  source: blockingSource,
  highlights: [
    {
      lines: [13, 15],
      note: 'the bug: the heavy chart is built during every render, including the render caused by a keystroke',
    },
    {
      lines: [42, 45],
      note: 'setInput marks the component dirty; the new character cannot commit until the chart render finishes',
    },
    {
      lines: [21, 26],
      note: 'the delay meter measures what the learner feels: the keystroke to the commit that shows it',
    },
  ],
};

export const transitionForInputVariant: Variant = {
  id: 'transition-for-input',
  label: 'transition for the input',
  kind: 'bad',
  summary:
    'Type quickly: the keystroke count moves at once, but the text in the box arrives late or in a batch, so characters appear out of step with your typing. The input\'s own state is inside a transition, which is meant for work that may wait.',
  Demo: TransitionForInput,
  source: transitionInputSource,
  highlights: [
    {
      lines: [19, 22],
      note: 'the chart is built from the transition state; deferring the chart is right, deferring the input text is not',
    },
    {
      lines: [39, 46],
      note: 'the bug: setText, the value of the controlled input, runs inside startTransition instead of urgently',
    },
    {
      lines: [49, 51],
      note: 'the visible mismatch: the urgent keystroke count runs ahead of the text the box can show',
    },
  ],
};

export const a05Variants: Variant[] = [
  goodFilterVariant,
  blockingFilterVariant,
  transitionForInputVariant,
];
