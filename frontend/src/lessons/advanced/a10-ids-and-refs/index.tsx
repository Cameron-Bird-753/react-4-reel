// Lesson a10 (step 1 skeleton): the demos, variants and registry entry land
// first; the lesson text follows in step 2 (docs/architecture/
// lessons-m16-spec.md section 0 and section a10).
import type { Lesson } from '../../../engine/types';
import { a10Variants } from './variants';

function Pending() {
  return <p>Lesson text follows in the next step.</p>;
}

export const a10Lesson: Lesson = {
  id: 'a10',
  track: 'advanced',
  lab: 'dashboard',
  title: 'useId, useImperativeHandle and ref as a prop',
  plainGoal:
    'Give repeated widget fields their own ids with useId, expose one method from a chart with useImperativeHandle, and pass ref as a plain prop instead of reaching into the DOM.',
  variants: a10Variants,
  controls: ['mount', 'strict'],
  Plain: Pending,
  Technical: Pending,
  whatBreaks: Pending,
  spotIt: [{ tool: 'Elements panel', steps: ['Duplicate ids show up here.'] }],
  versions: {
    same: 'useId works the same way in React 18 and React 19.',
    source: 'https://react.dev/reference/react/useId',
  },
  review: [
    {
      snippet: 'const id = useId();',
      question: 'What is the id for?',
      choices: ['A label and an input', 'A key', 'A CSS class'],
      answer: 0,
      why: 'The id pairs a label with its input.',
    },
  ],
  learnMore: 'I am learning React (advanced level). Explain useId, useImperativeHandle and ref as a prop.',
  concepts: ['semantic-dom'],
  pitfalls: ['forwardref-everywhere'],
};
