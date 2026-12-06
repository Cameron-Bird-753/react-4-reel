// Lesson a05: useTransition and useDeferredValue (docs/architecture/
// lessons-m15-spec.md section 0 and section a05, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11). Step 1 registers the lesson and
// its demos; the full lesson text is added in step 2.
import type { Lesson } from '../../../engine/types';
import { a05Variants } from './variants';

function Plain() {
  return <p>The lesson text is added in step 2.</p>;
}

function Technical() {
  return <p>The technical text is added in step 2.</p>;
}

function WhatBreaks() {
  return <p>The per-variant explanations are added in step 2.</p>;
}

export const a05Lesson: Lesson = {
  id: 'a05',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Staying responsive with transitions',
  plainGoal:
    'Keep typing responsive while a heavy chart list catches up, then see what goes wrong when every keystroke blocks on the chart or when the input itself is put in a transition.',
  variants: a05Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Profiler',
      steps: ['Type one character and look for a long commit.'],
    },
  ],
  versions: {
    same: 'Transitions and deferred values are the same idea in React 18 and 19.',
    changed: {
      r18: 'startTransition takes a synchronous function.',
      r19: 'A transition may also take an async function, which is the Actions model.',
      note: 'The isPending flag and useDeferredValue work the same way.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/react/useTransition',
      'https://react.dev/blog/2024/12/05/react-19#actions',
    ],
  },
  review: [
    {
      snippet: 'setInput(event.target.value);\nstartTransition(() => setFilter(event.target.value));',
      question: 'Which update stays urgent in this pair?',
      choices: ['The input text', 'The filter', 'Both'],
      answer: 0,
      why: 'The input needs to commit at once; the heavy filter result may wait in a transition.',
    },
  ],
  learnMore:
    'I am learning React (advanced level). Explain useTransition and useDeferredValue. I understand components, props, state, rendering and the commit phase.',
  concepts: [],
  pitfalls: ['typing-feels-slow'],
};
