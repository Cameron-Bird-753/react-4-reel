// Lesson r02: Reading a component top to bottom (docs/architecture/
// curriculum.md, Reading & Reviewing track; docs/architecture/
// lessons-m8-spec.md section r02). Step 1 of the task registers the demos; the
// lesson text in this file is written in step 2.
import type { Lesson } from '../../../engine/types';
import { r02Variants } from './variants';

function Plain() {
  return <p>The lesson text is written in step 2.</p>;
}

function Technical() {
  return <p>The lesson text is written in step 2.</p>;
}

function WhatBreaks() {
  return <p>The lesson text is written in step 2.</p>;
}

export const r02Lesson: Lesson = {
  id: 'r02',
  track: 'reading',
  lab: 'shop',
  title: 'Reading a component top to bottom',
  plainGoal:
    'Read a component in a fixed order and ask one question at each part, so the bugs show up before the demo runs.',
  variants: r02Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [{ tool: 'Editor outline view', steps: ['Open the file and read its parts top to bottom.'] }],
  versions: {
    same: 'The reading order is the same in React 18 and 19.',
    source: 'https://react.dev/learn/you-might-not-need-an-effect',
  },
  review: [
    {
      snippet: 'const [total, setTotal] = useState(0);',
      question: 'Could this be calculated?',
      choices: ['Yes, from the items prop', 'No, it must be state'],
      answer: 0,
      why: 'A total can be computed during render.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read a component top to bottom.`,
  concepts: ['ownership'],
  pitfalls: [],
};
