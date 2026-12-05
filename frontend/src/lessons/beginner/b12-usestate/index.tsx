// Lesson b12: useState keeps a snapshot of state
// (docs/architecture/lessons-m6-spec.md section b12 and section 0). This module
// names the lesson, its lab and its variants so the registry can list it after
// b11; step 2 of the order fills in the Plain, Technical, whatBreaks, spotIt,
// versions, review, learnMore and troubleshooting text.
import type { Lesson } from '../../../engine/types';
import { b12Variants } from './variants';

function Placeholder() {
  return <p>The lesson text follows in step 2.</p>;
}

export const b12Lesson: Lesson = {
  id: 'b12',
  track: 'beginner',
  lab: 'clock',
  title: 'useState: state is a snapshot',
  plainGoal:
    'Watch one click add three, a list grow and a profile keep its fields, then see what happens when updates read the same old state, change an array in place, or replace an object.',
  variants: b12Variants,
  controls: ['mount', 'strict', 'step'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [{ tool: 'Timeline setState lines', steps: ['Watch the from -> to value of every state update.'] }],
  versions: {
    same: 'Updates are batched in React 18 and 19 alike; automatic batching outside event handlers arrived in React 18.',
    newIn19: false,
    source: [
      'https://react.dev/learn/queueing-a-series-of-state-updates',
      'https://react.dev/learn/updating-arrays-in-state',
    ],
  },
  review: [
    {
      snippet: 'setCount(count + 1);\nsetCount(count + 1);',
      question: 'Why does the count go up by one after this handler?',
      choices: ['Both calls read the same snapshot', 'React ignores the second call'],
      answer: 0,
      why: 'The next render is when the new state exists; both calls were made with the value of this render.',
    },
  ],
  learnMore:
    'I am learning React (beginner level). Explain why state is a snapshot and how to update it correctly. I understand components, props, state and re-rendering.',
  concepts: ['snapshot'],
  pitfalls: ['value-one-step-behind', 'nothing-updates-after-change', 'nested-object-loses-fields'],
};
