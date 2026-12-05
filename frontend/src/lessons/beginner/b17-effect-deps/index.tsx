// Lesson b17: useEffect 1: mount and dependencies (docs/architecture/
// lessons-m7-spec.md section b17 and section 0). Step 1 registers the lesson
// with its four variants; the full lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { b17Variants } from './variants';

function Plain() {
  return (
    <p>
      A standing order at the bank tells the clerk what to do every month. It
      only has to change when the amount changes, not every time you walk past
      the desk.
    </p>
  );
}

function Technical() {
  return (
    <p>
      An effect runs after every commit unless a dependency array tells React
      which values it reads; it re-runs when one of those values changes.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      An effect without a dependency array runs on every render, a missing
      dependency keeps an old value, and a fresh object in the dependency array
      makes the effect run in a loop.
    </p>
  );
}

export const b17Lesson: Lesson = {
  id: 'b17',
  track: 'beginner',
  lab: 'clock',
  title: 'useEffect 1: mount and dependencies',
  plainGoal:
    'Watch when an effect runs: once on mount and again when a value it reads changes. The Bad variants run it on every render, keep an old value, and loop on a new object.',
  variants: b17Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline: effect run lines',
      steps: ['Watch the effect run lines while the clock ticks.'],
    },
  ],
  versions: {
    same: 'The dependency array works the same in React 18 and 19.',
    source: 'https://react.dev/learn/synchronizing-with-effects',
  },
  review: [
    {
      snippet: `useEffect(() => {
  setInterval(() => setCount((value) => value + 1), 1000);
});`,
      question: 'When does this effect run?',
      choices: ['After every render', 'Once on mount', 'Never'],
      answer: 0,
      why: 'Without a dependency array, React runs the effect after every render.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain the useEffect dependency array to me.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync'],
  pitfalls: ['effect-runs-every-render', 'effect-uses-old-value'],
};
