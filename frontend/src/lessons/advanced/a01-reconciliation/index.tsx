// Lesson a01: Reconciliation deep dive (docs/architecture/curriculum.md,
// Advanced track; docs/architecture/lessons-m15-spec.md section a01). Step 1
// registers the three demos; the lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { a01Variants } from './variants';

function Plain() {
  return <p>The lesson text is written in step 2.</p>;
}

function Technical() {
  return <p>The lesson text is written in step 2.</p>;
}

function WhatBreaks() {
  return <p>The lesson text is written in step 2.</p>;
}

export const a01Lesson: Lesson = {
  id: 'a01',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Reconciliation deep dive',
  plainGoal:
    'Keep each widget note while the view changes and the grid is reordered, then see the two ways React throws that state away: a different component type at the same position, and an unkeyed list whose positions shifted.',
  variants: a01Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [{ tool: 'DOM panel', steps: ['The lesson text is written in step 2.'] }],
  versions: {
    same: 'The lesson text is written in step 2.',
    source: 'https://react.dev/learn/preserving-and-resetting-state',
  },
  review: [
    {
      snippet: 'const view = mode === "chart" ? <Chart /> : <Table />;',
      question: 'Why is the note empty after switching the view?',
      choices: ['The two views are different component types'],
      answer: 0,
      why: 'The lesson text is written in step 2.',
    },
    {
      snippet: '[{showBanner && <Banner />}, ...cards]',
      question: 'Why do the notes move to other widgets?',
      choices: ['The unkeyed cards are matched by position'],
      answer: 0,
      why: 'The lesson text is written in step 2.',
    },
  ],
  learnMore: 'The lesson text is written in step 2.',
  concepts: [],
  pitfalls: [],
};
