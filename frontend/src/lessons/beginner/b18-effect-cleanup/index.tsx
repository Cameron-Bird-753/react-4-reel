// Lesson b18: useEffect cleanup (docs/architecture/curriculum.md, beginner
// track, Clock & Counter lab; docs/architecture/lesson-spec.md section 2).
// Step 1 registers the demos; step 2 fills in the lesson text.
import type { Lesson } from '../../../engine/types';
import { b18Variants } from './variants';

function Plain() {
  return <p>A component that starts a timer or a listener has to stop it again.</p>;
}

function Technical() {
  return <p>An effect returns a cleanup function, and React runs it on unmount.</p>;
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: no interval cleanup</h3>
      <p>The clock ticks faster after each mount and keeps ticking after unmount.</p>
    </div>
  );
}

export const b18Lesson: Lesson = {
  id: 'b18',
  track: 'beginner',
  lab: 'clock',
  title: 'useEffect 2: cleanup',
  plainGoal: 'Watch timers, listeners and requests outlive a component, then stop them.',
  variants: b18Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'State & leaks tab',
      steps: ['Unmount the demo.', 'Read the Alive resources list.'],
    },
  ],
  versions: {
    same: 'Effects and their cleanups work the same way in React 18 and 19.',
    source: 'https://react.dev/reference/react/StrictMode',
  },
  review: [
    {
      snippet: 'useEffect(() => {\n  setInterval(tick, 1000);\n}, []);',
      question: 'What is missing?',
      choices: ['A cleanup function', 'A dependency array'],
      answer: 0,
      why: 'The interval is never cleared.',
    },
  ],
  learnMore: 'I am learning React (beginner level). Explain effect cleanup to me.',
  concepts: [],
  pitfalls: [],
};
