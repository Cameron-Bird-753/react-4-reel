// The two a03 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m15-spec.md section a03): the Good grid
// memoised by hand with a panel that describes what React Compiler would cache,
// and the Bad card that writes to a prop and reads a ref during render, so the
// compiler would skip it and the screen shows a stale filter value. The
// highlights mark the lines the lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './HandMemo.good.tsx?raw';
import rulesBreakSource from './rules-break-compiler.bad.tsx?raw';
import { HandMemoGrid } from './HandMemo.good';
import { RulesBreakCompiler } from './rules-break-compiler.bad';

export const goodGridVariant: Variant = {
  id: 'good',
  label: 'memoised by hand, compiler-style',
  kind: 'good',
  summary:
    'Type in the filter: the grid re-renders but a row that stays on screen keeps its render count. memo, useCallback and useMemo do by hand what the compiler would insert automatically, and the panel shows the cache the compiler would build.',
  Demo: HandMemoGrid,
  source: goodSource,
  highlights: [
    {
      lines: [37, 37],
      note: 'memo wraps the row component: React compares its new props with the previous ones and skips the render when they are equal',
    },
    {
      lines: [91, 93],
      note: 'useCallback keeps one select function for the life of the grid, so the handler prop is the same reference on every render',
    },
    {
      lines: [97, 103],
      note: 'useMemo recomputes the filtered array only when the filter changes; the row objects inside it come from the module, so their identity is stable',
    },
    {
      lines: [134, 145],
      note: 'the side panel that shows what the compiler would do: it caches values and JSX by the inputs they read, which is the same result as the hand-written memo',
    },
  ],
};

export const rulesBreakVariant: Variant = {
  id: 'rules-break-compiler',
  label: 'rules the compiler skips',
  kind: 'bad',
  summary:
    'Type in the filter: the input shows the new text, but every card still shows the previous filter value. The card reads a ref during render and writes to a prop, two Rules of React breaks that stop the compiler from caching it safely.',
  Demo: RulesBreakCompiler,
  source: rulesBreakSource,
  highlights: [
    {
      lines: [33, 33],
      note: 'the first rule break: the render writes to a prop object, so the output no longer depends only on the inputs',
    },
    {
      lines: [38, 39],
      note: 'the second rule break: the render reads a ref, which holds what the previous commit wrote',
    },
    {
      lines: [41, 43],
      note: 'the effect updates the ref after the commit; the stale text is visible because render runs before this',
    },
    {
      lines: [79, 97],
      note: 'the panel explains why the compiler skips this component instead of caching it',
    },
  ],
};

export const a03Variants: Variant[] = [goodGridVariant, rulesBreakVariant];
