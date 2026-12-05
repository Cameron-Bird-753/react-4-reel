// Lesson i12: Debug kit 3 and intermediate capstone (docs/architecture/
// curriculum.md, Intermediate track; docs/architecture/lessons-m14-spec.md
// section i12). Step 1 registers the two demos; the lesson text follows in
// step 2.
import type { Lesson } from '../../../engine/types';
import { i12Variants } from './variants';

function Plain() {
  return <p>The lesson text is written in step 2.</p>;
}

function Technical() {
  return <p>The lesson text is written in step 2.</p>;
}

function WhatBreaks() {
  return <p>The lesson text is written in step 2.</p>;
}

export const i12Lesson: Lesson = {
  id: 'i12',
  track: 'intermediate',
  lab: 'chat',
  title: 'Debug kit 3 and intermediate capstone',
  plainGoal:
    'Hunt the six seeded bugs in a small Team Chat app with the Profiler, "Why did this render?", Highlight updates and the Leaks tab, then check the same app with every rule in place.',
  variants: i12Variants,
  controls: ['mount', 'strict', 'slowNetwork', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [{ tool: 'Profiler', steps: ['The lesson text is written in step 2.'] }],
  versions: {
    same: 'The lesson text is written in step 2.',
    source: 'https://react.dev/reference/react/Profiler',
  },
  review: [
    {
      snippet: 'const value = { room, draft };',
      question: 'Why does the room list re-render while typing?',
      choices: ['The context value is a new object on every render'],
      answer: 0,
      why: 'The lesson text is written in step 2.',
    },
    {
      snippet: 'useEffect(() => { fakeSocket(room).subscribe(setMessages); }, [room]);',
      question: 'Why do the old rooms keep sending?',
      choices: ['The effect returns no unsubscribe cleanup'],
      answer: 0,
      why: 'The lesson text is written in step 2.',
    },
  ],
  learnMore: 'The lesson text is written in step 2.',
  concepts: [],
  pitfalls: [],
};
