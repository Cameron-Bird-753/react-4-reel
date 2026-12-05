// Lesson i04: useRef: DOM refs, focus and mutable values
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i04). The demos and variants
// live beside this file; the full lesson text is added in step 2.
import type { Lesson } from '../../../engine/types';
import { i04Variants } from './variants';

function Plain() {
  return <p>The dialog demo is in the folder; the lesson text follows in step 2.</p>;
}

function Technical() {
  return <p>The technical text follows in step 2.</p>;
}

function WhatBreaks() {
  return <p>The what-breaks notes follow in step 2.</p>;
}

export const i04Lesson: Lesson = {
  id: 'i04',
  track: 'intermediate',
  lab: 'shop',
  title: 'useRef: DOM refs, focus and mutable values',
  plainGoal:
    'Use a ref to reach a DOM node, move and return focus in a dialog, keep Tab inside it, and hold a mutable value that must not re-render the screen.',
  variants: i04Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'document.activeElement in the Console',
      steps: ['Open a demo and log document.activeElement after each step.'],
    },
  ],
  versions: {
    same: 'useRef and DOM refs work the same way in React 18 and 19.',
    source: 'https://react.dev/reference/react/useRef',
  },
  review: [
    {
      snippet: 'const inputRef = useRef<HTMLInputElement>(null);\nconst value = inputRef.current.value;',
      question: 'What happens on the first render?',
      choices: ['The read throws, because the ref is null before the commit', 'The read returns an empty string'],
      answer: 0,
      why: 'Refs are filled after the commit, so the first render sees null.',
    },
  ],
  learnMore: 'I am learning React (intermediate level). Explain useRef.',
  concepts: ['semantic-dom'],
  pitfalls: ['ref-current-is-null'],
};
