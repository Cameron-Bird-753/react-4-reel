// Lesson a02: memo, useMemo and useCallback (docs/architecture/
// lessons-m15-spec.md section 0 and section a02, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11). Step 1 registers the lesson and
// its demos; the full lesson text is added in step 2.
import type { Lesson } from '../../../engine/types';
import { a02Variants } from './variants';

function Plain() {
  return <p>The lesson text is added in step 2.</p>;
}

function Technical() {
  return <p>The technical text is added in step 2.</p>;
}

function WhatBreaks() {
  return <p>The per-variant explanations are added in step 2.</p>;
}

export const a02Lesson: Lesson = {
  id: 'a02',
  track: 'advanced',
  lab: 'dashboard',
  title: 'memo, useMemo and useCallback',
  plainGoal:
    'Keep the grid rows from re-rendering on every keystroke with memo and stable props, then see why a new object or function defeats memo and why memoisation with wrong dependencies shows stale data.',
  variants: a02Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Profiler',
      steps: ['Record a filter keystroke and compare the rows in the commit.'],
    },
  ],
  versions: {
    same: 'memo, useMemo and useCallback behave the same in React 18 and 19.',
    source: 'https://react.dev/reference/react/memo',
  },
  review: [
    {
      snippet: 'const Row = memo(function Row({ row }: { row: Row }) { return <p>{row.name}</p>; });',
      question: 'When does memo skip the row?',
      choices: ['When every prop is the same as the previous render', 'Never'],
      answer: 0,
      why: 'memo compares the props with Object.is and skips the render when they are equal.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain memo, useMemo and useCallback. I understand components, props, state and rendering.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each.
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['memo-does-not-help', 'huge-list-slow'],
};
