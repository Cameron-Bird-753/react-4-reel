// Lesson b01: how to read this app and read code (docs/architecture/curriculum.md,
// beginner track, no lab; docs/architecture/lesson-spec.md sections 1, 2 and 5).
// Step 1 registers the lesson and its demos; the full teaching text and the
// line highlights for the code viewer are written in step 2.
import type { Lesson } from '../../../engine/types';
import { b01Variants } from './variants';

function Plain() {
  return (
    <p>
      This page shows one small file beside a live demo, then seven sections that explain
      the file and the one mistake in its Bad version.
    </p>
  );
}

function Technical() {
  return (
    <p>
      The Good file is one module: an import, a helper function, the component function and
      the JSX it returns.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      Clicking the Bad button throws a TypeError in the Console, so the greeting stays
      unchanged.
    </p>
  );
}

export const b01Lesson: Lesson = {
  id: 'b01',
  track: 'beginner',
  lab: 'none',
  title: 'How to read this app and read code',
  plainGoal:
    'Tour the lesson page, read one small file top to bottom, and follow the red Console message a typo raises.',
  variants: b01Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console',
      steps: [
        'Open the browser DevTools and select the Console tab.',
        'Click "Load saved name" on the Bad variant: the first line of the red message reads "Uncaught TypeError: Cannot read properties of undefined (reading \'trim\')".',
        'The message names the string method that was called on undefined, not the misspelled key.',
        'Click the file:line link at the right end of the message; the Sources panel opens the Bad file on the line that threw.',
      ],
    },
    {
      tool: 'Sources',
      steps: [
        'Read the opened line from left to right: data.nmae is the key that does not exist, and .trim() is the call that uses it.',
        'Compare the same line in the Good variant (the Diff vs Good button marks it): there the key is data.name.',
      ],
    },
  ],
  versions: {
    same: 'Nothing in this lesson differs between React 18 and 19: in both versions a component is a function that returns JSX, and an error thrown in an event handler reaches the browser Console with the same stack trace.',
    source: 'https://react.dev/learn/your-first-component',
  },
  review: [
    {
      snippet: `const data = JSON.parse('{"name":"Team Lead"}');
const label = data.nmae.trim();`,
      question:
        "The Console says Cannot read properties of undefined (reading 'trim'). What is the smallest fix?",
      choices: [
        'Rename nmae to name, so the key that is read exists',
        'Wrap the whole click handler in try/catch',
        'Change trim() to toUpperCase()',
      ],
      answer: 0,
      why: 'The property name and the string method are separate: nmae is a typo, so data.nmae is undefined and trim() is called on undefined. Fixing the key removes the undefined before the method runs; the other choices hide or move the error.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain how to read a small component file top to bottom and how to read a TypeError in the browser Console. I understand HTML, functions and modules.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['cannot-read-properties-of-undefined'],
  troubleshooting: {
    describe:
      'Expected: clicking "Load saved name" shows the greeting. Actual: the greeting stays "No saved name yet. Click the button." and a red message appears in the Console.',
    locate:
      'The Greeting component in the demo; the greeting paragraph is the element that did not change.',
    inspect:
      'Read the red message: it names the method (trim) that was called on undefined. Read the file:line link: it points into the Bad file at the line with data.nmae.trim().',
    hypothesis:
      'The key read from the parsed data is misspelled, so the value is undefined before the method runs. Rename nmae to name and click again.',
    prevent:
      'Give the parsed data a type, so TypeScript reports data.nmae before the app runs; a typed model for API and saved data comes in b08.',
  },
};
