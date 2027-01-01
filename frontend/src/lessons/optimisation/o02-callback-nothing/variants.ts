// The variants of lesson o02 (docs/architecture/lesson-spec.md section 2 and
// docs/architecture/visuals-spec.md section 3).
import type { Variant } from '../../../engine/types';
import { PairedToolbar } from './Toolbar.good';
import goodSource from './Toolbar.good.tsx?raw';
import { NobodyCompares } from './no-memo-child.bad';
import noMemoChildSource from './no-memo-child.bad.tsx?raw';
import { AlwaysANewFunction } from './changing-deps.bad';
import changingDepsSource from './changing-deps.bad.tsx?raw';

export const goodVariant: Variant = {
  id: 'good',
  label: 'useCallback and memo as a pair',
  kind: 'good',
  summary: 'Type a note: the toolbar stays at one render. useCallback returns the same function each time, and memo on the toolbar checks that and skips it.',
  Demo: PairedToolbar,
  source: goodSource,
  highlights: [
    {
      lines: [8, 8],
      note: 'memo is the half that compares',
    },
    {
      lines: [28, 30],
      note: 'useCallback is the half that keeps the function the same',
    },
  ],
};

export const noMemoChildVariant: Variant = {
  id: 'no-memo-child',
  label: 'nobody compares',
  kind: 'bad',
  summary: 'Type a note: the toolbar renders on every key although its handler never changes. A plain child renders whenever its parent does, so the stable function is never looked at.',
  Demo: NobodyCompares,
  source: noMemoChildSource,
  highlights: [
    {
      lines: [9, 9],
      note: 'no memo: the toolbar renders with its parent, whatever its props are',
    },
    {
      lines: [29, 31],
      note: 'this function does stay the same, and nobody uses that fact',
    },
  ],
  prediction: {
    question: 'onRefresh is the same function on every render, thanks to useCallback. You type three letters in the note. How many more times does the toolbar render?',
    choices: [
      'None, because its only prop has not changed',
      'Three, once for each letter',
      'One, for the last letter',
    ],
    answer: 1,
    explain: 'The page renders on each key, and a plain child renders with its parent. React compares props only for components in memo.',
  },
};

export const changingDepsVariant: Variant = {
  id: 'changing-deps',
  label: 'a dependency that always changes',
  kind: 'bad',
  summary: 'Type a note: the toolbar renders on every key although both memo and useCallback are there. The handler depends on the note, so each key makes a new function.',
  Demo: AlwaysANewFunction,
  source: changingDepsSource,
  highlights: [
    {
      lines: [8, 8],
      note: 'memo compares, and finds a new function each time',
    },
    {
      lines: [28, 30],
      note: 'the list is correct, but note changes on every key',
    },
  ],
};

export const o02Variants: Variant[] = [goodVariant, noMemoChildVariant, changingDepsVariant];
