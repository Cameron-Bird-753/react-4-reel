// Lesson a06: Suspense, lazy and use (docs/architecture/lessons-m15-spec.md
// section 0 and section a06, docs/architecture/lesson-spec.md sections 2, 5, 6,
// 10 and 11). Step 1 registers the lesson and its demos; the full lesson text
// is added in step 2.
import type { Lesson } from '../../../engine/types';
import { a06Variants } from './variants';

function Plain() {
  return <p>The lesson text is added in step 2.</p>;
}

function Technical() {
  return <p>The technical text is added in step 2.</p>;
}

function WhatBreaks() {
  return <p>The per-variant explanations are added in step 2.</p>;
}

export const a06Lesson: Lesson = {
  id: 'a06',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Suspense, lazy and use',
  plainGoal:
    'Watch a dashboard fill in widget by widget while the rest of the page stays usable, then see what happens when a promise is recreated on every render or one boundary covers the whole page.',
  variants: a06Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Network',
      steps: ['Watch the same request while the widget loads.'],
    },
  ],
  versions: {
    same: 'A Suspense boundary with a fallback and a lazy-loaded component work the same way in React 18 and 19.',
    changed: {
      r18: 'Suspense handles lazy components and data only through a library that co-operates with it.',
      r19: 'use reads a promise during render, so a component can suspend on data as well as on code.',
      note: 'The promise passed to use must stay stable across renders.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/react/use',
      'https://react.dev/reference/react/Suspense',
    ],
  },
  review: [
    {
      snippet: `function Widget() {
  const data = use(fetchWidget());
  return <p>{data.title}</p>;
}`,
      question: 'Why does the loading fallback never settle?',
      choices: [
        'fetchWidget returns a new promise on every render, so each retry starts again',
        'use cannot read promises in a component',
        'Suspense needs a key to retry',
      ],
      answer: 0,
      why: 'use suspends on the promise it was given; a promise created during render is new on every retry, so the component never reads the same result twice. Cache the promise or create it outside render.',
    },
  ],
  learnMore:
    'I am learning React (advanced level). Explain Suspense, lazy and the use hook. I understand components, props, state, rendering, the commit phase and promises.',
  concepts: ['async-order'],
  pitfalls: ['suspends-forever'],
};
