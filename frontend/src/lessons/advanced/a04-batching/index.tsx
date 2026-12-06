// Lesson a04: Batching and flushSync (docs/architecture/lessons-m15-spec.md
// section 0 and section a04, docs/architecture/lesson-spec.md sections 2, 5, 6,
// 10 and 11). Step 1 registers the lesson and its demos; the full lesson text
// is added in step 2.
import type { Lesson } from '../../../engine/types';
import { a04Variants } from './variants';

function Plain() {
  return <p>The lesson text is added in step 2.</p>;
}

function Technical() {
  return <p>The technical text is added in step 2.</p>;
}

function WhatBreaks() {
  return <p>The per-variant explanations are added in step 2.</p>;
}

export const a04Lesson: Lesson = {
  id: 'a04',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Batching and flushSync',
  plainGoal:
    'See three updates land in one render, then see what goes wrong when a click reads the DOM before React updates it and when every update is forced through flushSync.',
  variants: a04Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline',
      steps: ['Click once and count the render lines for that one click.'],
    },
  ],
  versions: {
    same: 'Updates in timeouts and promises are batched automatically since React 18, and flushSync behaves the same in React 18 and 19.',
    source: [
      'https://react.dev/reference/react-dom/flushSync',
      'https://react.dev/learn/queueing-a-series-of-state-updates',
    ],
  },
  review: [
    {
      snippet: 'setCount((value) => value + 1);\nsetCount((value) => value + 1);\nsetCount((value) => value + 1);',
      question: 'How many renders do these three updates cause inside one click?',
      choices: ['One', 'Three', 'None'],
      answer: 0,
      why: 'React batches the three updates made in the same event into one render.',
    },
  ],
  learnMore:
    'I am learning React (advanced level). Explain batching and flushSync. I understand components, props, state, rendering and the commit phase.',
  concepts: ['snapshot'],
  pitfalls: [],
};
