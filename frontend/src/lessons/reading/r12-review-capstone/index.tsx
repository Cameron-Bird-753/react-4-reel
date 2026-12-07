// Lesson r12: Reading capstone: review a code base (docs/architecture/
// curriculum.md and docs/architecture/lessons-m11-spec.md section r12). The
// demos live beside this file; the lesson text follows lesson-spec sections 2,
// 5, 6, 10 and 11. Step 1 wires the demos into the registry; the lesson text is
// written in step 2.
import type { Lesson } from '../../../engine/types';
import { r12Variants } from './variants';

function Plain() {
  return <p>The full lesson text is added in the lesson-text step.</p>;
}

function Technical() {
  return <p>The full technical text is added in the lesson-text step.</p>;
}

function WhatBreaks() {
  return <p>The findings are listed in the lesson-text step.</p>;
}

export const r12Lesson: Lesson = {
  id: 'r12',
  track: 'reading',
  lab: 'shop',
  title: 'Reading capstone: review a code base',
  plainGoal:
    'Review a small multi-file Shop + Chat code base: read each file in order, ask the checklist questions, record findings by Field Guide category and compare them with the model review.',
  variants: r12Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The code base, file by file',
      steps: ['Read each file in the r02 order and ask the r05 checklist of it.'],
    },
  ],
  versions: {
    same: 'The review method is the same in React 18 and 19; the seeded issues are general React mistakes rather than API changes.',
    source: 'https://react.dev/learn',
  },
  review: [
    {
      snippet: 'const total = items.reduce((sum, item) => sum + item.price, 0);',
      question: 'Where does this total belong?',
      choices: [
        'In render, derived from items',
        'In state, copied by an effect',
        'In a module-level variable',
      ],
      answer: 0,
      why: 'A value calculated from props or state is derived data: compute it during render so it cannot go stale.',
    },
  ],
  learnMore: 'I am learning React (reading level). Explain how to review a small multi-file React code base.',
  concepts: [],
  pitfalls: [],
};
