// The variants of lesson o01 (docs/architecture/lesson-spec.md section 2 and
// docs/architecture/visuals-spec.md section 3).
import type { Variant } from '../../../engine/types';
import { MeasuredDashboard } from './Dashboard.good';
import goodSource from './Dashboard.good.tsx?raw';
import { MemoTheCheapPart } from './memo-the-cheap.bad';
import memoTheCheapSource from './memo-the-cheap.bad.tsx?raw';
import { GuessTheFilter } from './guess-the-filter.bad';
import guessTheFilterSource from './guess-the-filter.bad.tsx?raw';

export const goodVariant: Variant = {
  id: 'good',
  label: 'the slow part is memoised',
  kind: 'good',
  summary: 'Type in the filter: the chart keeps its render count and typing is quick. The numbers on the page showed that only the chart was slow, so only the chart got memo.',
  Demo: MeasuredDashboard,
  source: goodSource,
  highlights: [
    {
      lines: [12, 12],
      note: 'memo is on the one part that the numbers point at',
    },
    {
      lines: [16, 16],
      note: 'the slow work runs in the chart\'s render, so a skipped render skips the work',
    },
    {
      lines: [32, 32],
      note: 'the label is left alone: it costs almost nothing',
    },
  ],
};

export const memoTheCheapVariant: Variant = {
  id: 'memo-the-cheap',
  label: 'memo on the cheap part',
  kind: 'bad',
  summary: 'Type in the filter: the label is skipped, but the chart renders on every key and typing feels slow. The page is slow because the chart is not protected; the memo on the label is just of no use.',
  Demo: MemoTheCheapPart,
  source: memoTheCheapSource,
  highlights: [
    {
      lines: [11, 11],
      note: 'memo works here, but it saves a render that costs almost nothing',
    },
    {
      lines: [18, 18],
      note: 'the slow part has no memo and renders on every key',
    },
  ],
  prediction: {
    question: 'The label is now in memo. You type three letters in the filter. What do you notice?',
    choices: [
      'Typing is quick, because there is less to render',
      'Typing is as slow as before, because the chart still renders on each key',
      'The chart is skipped too, because it is next to the label',
    ],
    answer: 1,
    explain: 'memo skips only the component it wraps. The chart is the slow part, and nothing stops it from rendering.',
  },
};

export const guessTheFilterVariant: Variant = {
  id: 'guess-the-filter',
  label: 'a guess instead of a measurement',
  kind: 'bad',
  summary: 'Type in the filter and compare the two costs: the filter takes under 1 ms, the chart takes most of the time. useMemo went to the part that sounded slow.',
  Demo: GuessTheFilter,
  source: guessTheFilterSource,
  highlights: [
    {
      lines: [42, 47],
      note: 'the filter of six names was never slow, and its dependency changes on every key',
    },
    {
      lines: [21, 21],
      note: 'this is where the time goes',
    },
  ],
};

export const o01Variants: Variant[] = [goodVariant, memoTheCheapVariant, guessTheFilterVariant];
