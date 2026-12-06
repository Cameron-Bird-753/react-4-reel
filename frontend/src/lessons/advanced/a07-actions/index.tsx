// Lesson a07: Actions and forms in React 19 (docs/architecture/
// lessons-m16-spec.md section 0 and section a07, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11). Step 1 registers the lesson and
// its demos; the full lesson text is added in step 2.
import type { Lesson } from '../../../engine/types';
import { a07Variants } from './variants';

function Plain() {
  return <p>The lesson text is added in step 2.</p>;
}

function Technical() {
  return <p>The technical text is added in step 2.</p>;
}

function WhatBreaks() {
  return <p>The per-variant explanations are added in step 2.</p>;
}

export const a07Lesson: Lesson = {
  id: 'a07',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Actions and forms in React 19',
  plainGoal:
    'Save a settings form through a React 19 form action and watch an optimistic name roll back when the server rejects it, then see what happens without a rollback and without a pending state.',
  variants: a07Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Network',
      steps: ['The request list is filled in with the lesson text in step 2.'],
    },
  ],
  versions: {
    same: 'The version notes are added in step 2.',
    source: 'https://react.dev/reference/react/useActionState',
  },
  review: [
    {
      snippet: 'const [name, setName] = useState(savedName);',
      question: 'The review questions are added in step 2.',
      choices: ['The first answer', 'The second answer'],
      answer: 0,
      why: 'The explanation is added in step 2.',
    },
  ],
  learnMore: 'The learn-more prompt is added in step 2.',
  concepts: ['async-order'],
  pitfalls: ['optimistic-not-rolled-back', 'page-reloads-on-submit'],
};
