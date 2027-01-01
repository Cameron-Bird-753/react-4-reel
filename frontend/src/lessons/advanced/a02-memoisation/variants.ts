// The three a02 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m15-spec.md section a02): the Good
// grid whose memoised rows keep stable props, the Bad grid that passes a new
// style object and inline handler on every render, and the Bad grid that
// memoises a filtered array with the filter missing from its dependencies. The
// highlights mark the lines the lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './Grid.good.tsx?raw';
import newPropsSource from './memo-new-props.bad.tsx?raw';
import memoEverythingSource from './memo-everything.bad.tsx?raw';
import { FilteredGrid } from './Grid.good';
import { MemoNewProps } from './memo-new-props.bad';
import { MemoEverything } from './memo-everything.bad';

export const goodGridVariant: Variant = {
  id: 'good',
  label: 'stable props keep rows quiet',
  kind: 'good',
  summary:
    'Type in the filter: the grid re-renders but a row that stays on screen keeps its render count. memo can skip that row because its props stay the same object, function and boolean, thanks to useCallback and useMemo.',
  Demo: FilteredGrid,
  source: goodSource,
  highlights: [
    {
      lines: [37, 37],
      note: 'memo wraps the row component: React compares its new props with the previous ones and skips the render when they are equal',
    },
    {
      lines: [70, 72],
      note: 'useCallback keeps one select function for the life of the grid, so the handler prop is the same reference on every render',
    },
    {
      lines: [76, 82],
      note: 'useMemo recomputes the filtered array only when the filter changes; the row objects inside it come from the module, so their identity is stable',
    },
    {
      lines: [93, 93],
      note: 'the grid header re-renders on each keystroke; the row counts below it do not move',
    },
  ],
};

export const memoNewPropsVariant: Variant = {
  id: 'memo-new-props',
  label: 'new props each render',
  kind: 'bad',
  summary:
    'Type in the filter: every row counts another render on every keystroke, even rows whose data did not change. Each render passes a new style object and a new inline handler, so memo sees changed props and cannot skip anything.',
  Demo: MemoNewProps,
  source: newPropsSource,
  highlights: [
    {
      lines: [36, 41],
      note: 'the row is wrapped in memo, exactly like the Good variant',
    },
    {
      lines: [68, 70],
      note: 'the filtered array is rebuilt on every render; this costs a little but does not by itself re-render rows, because each row object is the same one',
    },
    {
      lines: [98, 102],
      note: 'the bug: a new style object and a new arrow function are created on every render, so memo compares two different references and re-renders every row',
    },
  ],
};

export const memoEverythingVariant: Variant = {
  id: 'memo-everything',
  label: 'memo everything, wrong deps',
  kind: 'bad',
  summary:
    'Type in the filter: the input shows the new text but the list and its count stay at the first render. useMemo reads the filter but its dependency array is empty, so React never recalculates the value and the screen shows a stale result.',
  Demo: MemoEverything,
  source: memoEverythingSource,
  highlights: [
    {
      lines: [33, 39],
      note: 'the bug: the memoised calculation reads filter but the dependency array is empty, so it keeps the result of the first render',
    },
    {
      lines: [43, 46],
      note: 'the same mistake on a trivial label: a memoised value must list everything it reads',
    },
    {
      lines: [65, 66],
      note: 'the input updates from state, but the count and the label beside it still describe the first render',
    },
  ],
};

export const a02Variants: Variant[] = [
  goodGridVariant,
  memoNewPropsVariant,
  memoEverythingVariant,
];
