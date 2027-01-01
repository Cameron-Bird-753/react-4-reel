// The variants of lesson o06 (docs/architecture/lesson-spec.md section 2 and
// docs/architecture/visuals-spec.md section 3).
import type { Variant } from '../../../engine/types';
import { WindowedLog } from './WindowedLog.good';
import goodSource from './WindowedLog.good.tsx?raw';
import { EveryRow } from './all-rows.bad';
import allRowsSource from './all-rows.bad.tsx?raw';
import { MemoRows } from './memo-rows.bad';
import memoRowsSource from './memo-rows.bad.tsx?raw';

export const goodVariant: Variant = {
  id: 'good',
  label: 'only the visible rows',
  kind: 'good',
  summary: 'Scroll the log: new rows appear, and "Rows in the page" stays small. Only the rows on the screen and three above and below are rendered; empty space stands in for the others.',
  Demo: WindowedLog,
  source: goodSource,
  highlights: [
    {
      lines: [15, 17],
      note: 'which rows are on the screen, worked out from the scroll position',
    },
    {
      lines: [44, 45],
      note: 'empty space as high as the missing rows, so the scroll bar is right',
    },
    {
      lines: [49, 49],
      note: 'tells a screen reader how long the whole list is',
    },
  ],
};

export const allRowsVariant: Variant = {
  id: 'all-rows',
  label: 'every row',
  kind: 'bad',
  summary: 'Type a note: with each key React goes through 1,500 rows, of which you see eight. The number of rows made so far climbs quickly.',
  Demo: EveryRow,
  source: allRowsSource,
  highlights: [
    {
      lines: [29, 33],
      note: 'all rows are made on every render',
    },
  ],
};

export const memoRowsVariant: Variant = {
  id: 'memo-rows',
  label: 'memo on each row',
  kind: 'bad',
  summary: 'Type a note: each row stays at 1x, so memo does its job. But all 1,500 rows are in the page, and Show again makes every one of them anew. memo cannot skip a first render.',
  Demo: MemoRows,
  source: memoRowsSource,
  highlights: [
    {
      lines: [9, 9],
      note: 'skips a row that was rendered before with the same row object',
    },
    {
      lines: [41, 43],
      note: 'the first show still makes all of them, and they all stay in the page',
    },
  ],
  prediction: {
    question: 'Each row is in memo. What does memo do for the very first show of the list?',
    choices: [
      'Nothing: each row has to be rendered once',
      'It renders only the rows on the screen',
      'It renders the rows in the background',
    ],
    answer: 0,
    explain: 'memo compares with the last render. The first time there is no last render, so all rows are made.',
  },
};

export const o06Variants: Variant[] = [goodVariant, allRowsVariant, memoRowsVariant];
