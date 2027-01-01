// The variants of lesson o05 (docs/architecture/lesson-spec.md section 2 and
// docs/architecture/visuals-spec.md section 3).
import type { Variant } from '../../../engine/types';
import { StateWhereItIsUsed } from './NoteFrame.good';
import goodSource from './NoteFrame.good.tsx?raw';
import { StateAtTheTop } from './state-too-high.bad';
import stateTooHighSource from './state-too-high.bad.tsx?raw';
import { MemoWithChildren } from './memo-children.bad';
import memoChildrenSource from './memo-children.bad.tsx?raw';

export const goodVariant: Variant = {
  id: 'good',
  label: 'state where it is used',
  kind: 'good',
  summary: 'Type a note: the frame renders on each key and the chart stays at one render. The note lives in the small frame, and the chart is handed in from above, so it is the same element each time.',
  Demo: StateWhereItIsUsed,
  source: goodSource,
  highlights: [
    {
      lines: [32, 32],
      note: 'the state is in the component that uses it',
    },
    {
      lines: [41, 41],
      note: 'the same element as in the last render, so React leaves it alone',
    },
    {
      lines: [54, 56],
      note: 'the page makes the chart element, and the page does not render when the note changes',
    },
  ],
};

export const stateTooHighVariant: Variant = {
  id: 'state-too-high',
  label: 'state at the top',
  kind: 'bad',
  summary: 'Type a note: the chart renders on every key and typing feels slow. The note lives in the page, so each key renders the page and everything in it.',
  Demo: StateAtTheTop,
  source: stateTooHighSource,
  highlights: [
    {
      lines: [30, 30],
      note: 'only the input needs this, but the whole page renders for it',
    },
    {
      lines: [43, 43],
      note: 'a child of the page, so it renders too',
    },
  ],
};

export const memoChildrenVariant: Variant = {
  id: 'memo-children',
  label: 'memo with children',
  kind: 'bad',
  summary: 'Type a note: the chart still renders on every key although its panel is in memo. The JSX between the tags is a prop too, and it is a new object on each render.',
  Demo: MemoWithChildren,
  source: memoChildrenSource,
  highlights: [
    {
      lines: [30, 30],
      note: 'memo compares all props, and children is one of them',
    },
    {
      lines: [51, 53],
      note: '<Chart /> makes a new element object each time the page renders',
    },
  ],
  prediction: {
    question: 'The chart sits inside a panel that is in memo. The panel has no other props. You type three letters. What does the chart do?',
    choices: [
      'It is skipped, because the panel has no props that change',
      'It renders three times, because children is a new prop each time',
      'It renders once at the end',
    ],
    answer: 1,
    explain: 'JSX makes an object. The page renders on each key and makes a new <Chart /> object, so memo finds a changed prop.',
  },
};

export const o05Variants: Variant[] = [goodVariant, stateTooHighVariant, memoChildrenVariant];
