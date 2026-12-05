// Lesson b07 shell: the demos and their tests land first, as the task's step 1
// asks; the lesson text is written in step 2
// (docs/architecture/lessons-m6-spec.md section b07 and section 0).
import type { Lesson } from '../../../engine/types';
import { b07Variants } from './variants';

function TextFollows() {
  return <p>The lesson text for b07 is written in the next step.</p>;
}

export const b07Lesson: Lesson = {
  id: 'b07',
  track: 'beginner',
  lab: 'clock',
  title: 'JSX becomes DOM: elements, components and hooks',
  plainGoal:
    'See how JSX becomes element objects, how one component used twice keeps two separate numbers, and why an empty list can print a 0.',
  variants: b07Variants,
  controls: ['mount', 'strict'],
  Plain: TextFollows,
  Technical: TextFollows,
  whatBreaks: TextFollows,
  spotIt: [
    {
      tool: 'Console warnings',
      steps: ['Read the hook-count error and the component stack it prints.'],
    },
  ],
  versions: {
    same: 'JSX and createElement work the same in React 18 and 19.',
    source: 'https://react.dev/learn/writing-markup-with-jsx',
  },
  review: [
    {
      snippet: 'const element = <Counter label="Cups" />;',
      question: 'What does JSX make here?',
      choices: ['An element object', 'A DOM node', 'A string of HTML'],
      answer: 0,
      why: 'JSX compiles to createElement, which returns an element object; React turns it into DOM nodes later.',
    },
  ],
  learnMore: 'I am learning React (beginner level). Explain how JSX becomes elements and DOM.',
  concepts: [],
  pitfalls: ['hooks-count-changed', 'zero-on-screen'],
};
