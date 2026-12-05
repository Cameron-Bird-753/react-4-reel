// Lesson b08 shell: the demos and their tests land first, as the task's step 1
// asks; the lesson text is written in step 2
// (docs/architecture/lessons-m6-spec.md section b08 and section 0).
import type { Lesson } from '../../../engine/types';
import { b08Variants } from './variants';

function TextFollows() {
  return <p>The lesson text for b08 is written in the next step.</p>;
}

export const b08Lesson: Lesson = {
  id: 'b08',
  track: 'beginner',
  lab: 'shop',
  title: 'Props and the tree: one-way data flow and types',
  plainGoal:
    'See how props carry data down and callbacks carry events up, and how TypeScript catches some wrong values while `any` lets others through.',
  variants: b08Variants,
  controls: ['mount'],
  Plain: TextFollows,
  Technical: TextFollows,
  whatBreaks: TextFollows,
  spotIt: [
    {
      tool: 'TypeScript error in the editor',
      steps: ['Read the red squiggle and the type it names.'],
    },
  ],
  versions: {
    same: 'Props are read-only in React 18 and 19: a child receives them and the owner of the data changes them.',
    newIn19: false,
    source: 'https://react.dev/learn/passing-props-to-a-component',
  },
  review: [
    {
      snippet: 'function Card({ product }) {\n  product.price = 0;\n  return <p>{product.price}</p>;\n}',
      question: 'Why is this wrong?',
      choices: ['Props are read-only', 'Numbers cannot be zero', 'The paragraph needs a key'],
      answer: 0,
      why: 'A prop belongs to the component that passed it; the child asks the owner to change it with a callback.',
    },
  ],
  learnMore: 'I am learning React (beginner level). Explain props, one-way data flow and TypeScript prop types.',
  concepts: ['data-flow'],
  pitfalls: ['ts-happy-app-crashes'],
};
