// Lesson b10: render and commit (docs/architecture/lessons-m6-spec.md section
// b10 and section 0). This module names the lesson, its lab and its variants so
// the registry can list it after b09; step 2 of the order fills in the Plain,
// Technical, whatBreaks, spotIt, versions, review, learnMore and troubleshooting
// text.
import type { Lesson } from '../../../engine/types';
import { b10Variants } from './variants';

function Placeholder() {
  return <p>The lesson text follows in step 2.</p>;
}

export const b10Lesson: Lesson = {
  id: 'b10',
  track: 'beginner',
  lab: 'clock',
  title: 'Render and commit',
  plainGoal:
    'Watch render calculate the page and commit write it, and see why a render must not do work outside that calculation.',
  variants: b10Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [{ tool: 'Timeline', steps: ['Watch the render and commit lines in order.'] }],
  versions: {
    same: 'StrictMode double-invokes render in development in both React 18 and 19; production builds are unaffected.',
    newIn19: false,
    source: [
      'https://react.dev/reference/react/StrictMode',
      'https://react.dev/learn/keeping-components-pure',
    ],
  },
  review: [
    {
      snippet: 'const ticket = Math.random();',
      question: 'Why does the ticket change on an unrelated keystroke?',
      choices: ['The render is impure', 'Random values arrive asynchronously'],
      answer: 0,
      why: 'A render must return the same output for the same props and state.',
    },
  ],
  learnMore:
    'I am learning React (beginner level). Explain render, commit and pure render. I understand components, props and useState.',
  concepts: ['pure-render'],
  pitfalls: ['renders-twice-in-dev', 'random-values-every-render'],
};
