// Lesson b20: Debug kit 2 and beginner capstone (docs/architecture/
// lessons-m7-spec.md section b20 and section 0). Step 1 registers the lesson
// with its two variants; the full lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { b20Variants } from './variants';

function Plain() {
  return (
    <p>
      A practice fire drill: one small shop with six small fires in it. The same
      seven-step method and the same tools find each one.
    </p>
  );
}

function Technical() {
  return (
    <p>
      The capstone combines the effects, async, lists, accessibility, ownership
      and DOM rules of the beginner track in one app. React DevTools, the
      Timeline and StrictMode show which rule a bug breaks.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad variant seeds one bug per earlier lesson: a leaking interval, a
      search race, index keys, a div button, a second cart count and a total
      written into the DOM by hand.
    </p>
  );
}

export const b20Lesson: Lesson = {
  id: 'b20',
  track: 'beginner',
  lab: 'shop',
  title: 'Debug kit 2 and beginner capstone',
  plainGoal:
    'Hunt six bugs in one mini shop with React DevTools, the Timeline, StrictMode and the hooks lint rule, then check the same app with every rule back in place.',
  variants: b20Variants,
  controls: ['mount', 'strict', 'slowNetwork', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools > Components',
      steps: ['Select the app and read its hooks while the demo runs.'],
    },
  ],
  versions: {
    same: 'The debugging tools and the six bug patterns work the same in React 18 and 19.',
    source: 'https://react.dev/blog/2024/12/05/react-19',
  },
  review: [
    {
      snippet: `useEffect(() => {
  setInterval(() => setSeconds((value) => value + 1), 1000);
}, []);`,
      question: 'The clock keeps ticking after the demo is unmounted. What is missing?',
      choices: [
        'A cleanup that calls clearInterval(handle)',
        'A dependency array on the effect',
        'A key on the clock component',
      ],
      answer: 0,
      why: 'The effect starts an interval and returns nothing, so unmount never stops it.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain how to debug a small React app with React DevTools, the Profiler, Highlight updates, StrictMode and the hooks lint rule.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'async-order', 'identity', 'semantic-dom', 'effects-sync'],
  pitfalls: ['objects-not-valid-child', 'too-many-re-renders', 'zero-on-screen'],
};
