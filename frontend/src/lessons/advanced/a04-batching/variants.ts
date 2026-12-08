// The three a04 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m15-spec.md section a04): the Good
// feed whose three updates land in one render and whose one flushSync exists
// because the click reads the DOM, the Bad click that reads the DOM before
// React commits and scrolls to the old last row, and the Bad click that wraps
// every update in its own flushSync and so renders three times. The
// highlights mark the lines the lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './BatchedUpdates.good.tsx?raw';
import readDomSource from './read-dom-before-flush.bad.tsx?raw';
import flushEverywhereSource from './flushsync-everywhere.bad.tsx?raw';
import { BatchedUpdates } from './BatchedUpdates.good';
import { ReadDomBeforeFlush } from './read-dom-before-flush.bad';
import { FlushSyncEverywhere } from './flushsync-everywhere.bad';

export const goodBatchedVariant: Variant = {
  id: 'good',
  label: 'three updates, one render',
  kind: 'good',
  summary:
    'Click the first button: clicks, updates and the last source all change, yet the render count rises once. React batches the three updates into one render, and it does the same for updates made in a timeout or a promise. The one flushSync waits for the new row before the click reads the DOM.',
  Demo: BatchedUpdates,
  source: goodSource,
  prediction: {
    question:
      'With StrictMode off (the default), click "Run three updates in a click" once. By how much does "Renders" rise?',
    choices: ['By 1', 'By 2', 'By 3'],
    answer: 0,
    explain:
      'The click changes three pieces of state, but React batches the three updates into one render. With StrictMode on, the dev-only double render would make the count rise by two.',
  },
  highlights: [
    {
      lines: [31, 35],
      note: 'one click calls three setters; React collects them and renders once with all three values',
    },
    {
      lines: [39, 45],
      note: 'the same three updates inside a timeout are batched automatically since React 18, without an event handler',
    },
    {
      lines: [48, 54],
      note: 'a promise is not special either: React 18 and 19 batch its updates the same way',
    },
    {
      lines: [58, 70],
      note: 'the one deliberate flushSync: the new row must be in the DOM before the click can read its row number and scroll to it',
    },
  ],
};

export const readDomBeforeFlushVariant: Variant = {
  id: 'read-dom-before-flush',
  label: 'read the DOM before the flush',
  kind: 'bad',
  summary:
    'Click the button: the list gains row 10, but the status line says "scrolled to row 9, newest is 10". The click reads the last DOM element right after queueing the update, and React has not committed the new row yet.',
  Demo: ReadDomBeforeFlush,
  source: readDomSource,
  highlights: [
    {
      lines: [16, 18],
      note: 'the click queues the new row, then reads the DOM in the same handler',
    },
    {
      lines: [20, 27],
      note: 'the bug: the list still shows the previous render, so its last element is row 9 while the new row is 10',
    },
    {
      lines: [47, 53],
      note: 'the cause and the fix: read after the commit in an effect, or flush the update when this click must read the new DOM',
    },
  ],
};

export const flushSyncEverywhereVariant: Variant = {
  id: 'flushsync-everywhere',
  label: 'flushSync everywhere',
  kind: 'bad',
  summary:
    'Click the button once: clicks, updates and stamps each move by one, but the render count jumps by three. Each update is wrapped in its own flushSync, so React renders and commits three times where batching would have needed one.',
  Demo: FlushSyncEverywhere,
  source: flushEverywhereSource,
  highlights: [
    {
      lines: [19, 31],
      note: 'the bug: a separate flushSync per update forces three synchronous renders and commits for one click',
    },
    {
      lines: [43, 43],
      note: 'the render count on screen shows the cost: it rises by three per click (six with StrictMode on)',
    },
    {
      lines: [50, 56],
      note: 'flushSync is for reading the DOM immediately; with nothing to read in between, it only adds renders',
    },
  ],
};

export const a04Variants: Variant[] = [
  goodBatchedVariant,
  readDomBeforeFlushVariant,
  flushSyncEverywhereVariant,
];
