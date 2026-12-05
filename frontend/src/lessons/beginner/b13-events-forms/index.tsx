// Lesson b13: events and forms (docs/architecture/lessons-m7-spec.md section
// b13 and section 0). This module names the lesson, its lab and its variants so
// the registry can list it after b12; step 2 of the order fills in the Plain,
// Technical, whatBreaks, spotIt, versions, review, learnMore and
// troubleshooting text.
import type { Lesson } from '../../../engine/types';
import { b13Variants } from './variants';

function Placeholder() {
  return <p>The lesson text follows in step 2.</p>;
}

export const b13Lesson: Lesson = {
  id: 'b13',
  track: 'beginner',
  lab: 'shop',
  title: 'Events and forms: controlled inputs',
  plainGoal:
    'Type into a controlled checkout form and watch React write each value, then see four ways a form stops listening: a frozen input, an undefined-to-controlled warning, a duplicated id and a quantity kept as text.',
  variants: b13Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [
    {
      tool: 'Console warning text',
      steps: ['Read the value-without-onChange warning and match each line to the code.'],
    },
  ],
  versions: {
    same: 'Controlled inputs and submit events behave the same in React 18 and 19; React 19 adds form actions.',
    changed: {
      r18: 'onSubmit={handleSubmit} with event.preventDefault()',
      r19: '<form action={handleSubmit}> with FormData',
      note: 'Lesson a07 covers form actions in React 19.',
    },
    newIn19: true,
    source: 'https://react.dev/reference/react-dom/components/form',
  },
  review: [
    {
      snippet: '<input value={name} />',
      question: 'Why does typing do nothing?',
      choices: ['The input has a value but no onChange handler', 'The input needs a key'],
      answer: 0,
      why: 'A value prop without onChange makes React reset the field to the rendered value.',
    },
  ],
  learnMore:
    'I am learning React (beginner level). Explain controlled and uncontrolled inputs. I understand state, event handlers and JSX.',
  concepts: ['data-flow'],
  pitfalls: [
    'input-wont-type',
    'uncontrolled-to-controlled',
    'page-reloads-on-submit',
    'number-input-gives-string',
  ],
};
