// Lesson b05: the DOM. This module starts as the registry entry for step 1
// (demos, variants and the registry) and gets its lesson text in step 2
// (docs/architecture/lessons-m6-spec.md section b05, section 0).
import type { Lesson } from '../../../engine/types';
import { b05Variants } from './variants';

function NotWrittenYet() {
  return null;
}

export const b05Lesson: Lesson = {
  id: 'b05',
  track: 'beginner',
  lab: 'clock',
  title: 'The DOM: nodes, events and two displays',
  plainGoal:
    'Build a counter with plain DOM calls, keep both displays in sync, and watch one click bubble to a list listener.',
  variants: b05Variants,
  controls: ['mount', 'strict'],
  Plain: NotWrittenYet,
  Technical: NotWrittenYet,
  whatBreaks: NotWrittenYet,
  spotIt: [{ tool: 'Elements', steps: ['Placeholder until step 2.'] }],
  versions: {
    same: 'Placeholder until step 2.',
    source: 'https://react.dev/learn/manipulating-the-dom-with-refs',
  },
  review: [
    {
      snippet: 'count += 1',
      question: 'Placeholder until step 2?',
      choices: ['Yes'],
      answer: 0,
      why: 'Placeholder until step 2.',
    },
  ],
  learnMore: 'Placeholder until step 2.',
  concepts: ['ownership'],
  pitfalls: ['two-displays-disagree'],
};
