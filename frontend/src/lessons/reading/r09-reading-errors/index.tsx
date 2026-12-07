// Lesson r09: Reading error messages and stack traces
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section r09). Step 1 registers the demo
// lesson so the page and the registry build; step 2 fills the lesson text in
// the sections lesson-spec.md asks for.
import type { Lesson } from '../../../engine/types';
import { r09Variants } from './variants';

function Plain() {
  return (
    <p>
      An error message is a set of clues: the message, the file and line, the React
      components it came through, and the first line that names your own code.
    </p>
  );
}

function Technical() {
  return (
    <p>
      Read the message first, then the stack from the top until the first frame that
      names your file; React adds a component stack for render errors, and a minified
      production error needs its decoder link or a source map.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad variant reads the stack from the bottom or only its last line, so it
      lands in react-dom internals instead of the first frame in your own code.
    </p>
  );
}

export const r09Lesson: Lesson = {
  id: 'r09',
  track: 'reading',
  lab: 'shop',
  title: 'Reading error messages and stack traces',
  plainGoal:
    'Read an error message and its stack trace by its parts - message, where, component stack, your first frame - so you find the line in your own code instead of a library internal.',
  variants: r09Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The Console, starting at the top',
      steps: [
        'Read the first line as the message, then the frames below it as the call stack, newest first.',
        'For a React render error, expand the component stack and follow it from the component that failed up to the page.',
        'Stop at the first frame that names your own file; open that line before changing anything.',
      ],
    },
    {
      tool: 'Sources with source maps',
      steps: [
        'Open the frame in Sources and inspect the values in the Scope pane at the moment it threw.',
        'With a production build, enable source maps so the minified frame maps back to your original file and line.',
        'Compare the mapped line with the behaviour you expected; the frame is where it failed, not always why.',
      ],
    },
    {
      tool: 'The decoder page for minified errors',
      steps: [
        'Copy the short code, such as #185, from the minified message and open https://react.dev/errors/185.',
        'Read the full message and the cause the decoder page names before touching the code.',
        'Load the app source maps to turn react-dom.production.min.js frames into frames in your own files.',
      ],
    },
  ],
  versions: {
    same: 'Reading an error is the same in React 18 and 19: the first line is the message, the frames below are the call stack, and the first frame that names your file is where to look. The decoder page for minified errors is the same for both versions.',
    source: 'https://react.dev/errors',
  },
  review: [
    {
      snippet: `Uncaught TypeError: Cannot read properties of undefined (reading 'name')
    at ProductCard (Shop.tsx:18:24)
    at renderWithHooks (react-dom.development.js:15486:18)`,
      question: 'Which frame do you open first?',
      choices: [
        'ProductCard at Shop.tsx:18:24: the first frame that names your own file',
        'renderWithHooks in react-dom.development.js: React called the component, so React has the bug',
      ],
      answer: 0,
      why: 'The stack is newest first. The first frame that names your code is where to open the file; the React frame below it only says how the code was reached.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read an error message and a stack trace in a React project. I understand function components, props, state, effects, the browser Console and TypeScript errors.
1. Explain it in plain language first, then technically.
2. Show a good reading of a React, browser, network and TypeScript error, and 2 wrong readings, and what each wrong reading leads to.
3. Show how I would find the first frame in my own code with browser DevTools, and where source maps and the decoder page help.
4. Note anything that differs between React 18 and 19.
5. Give me a short stack trace to read with a hidden wrong first frame, and wait for my answer.`,
  concepts: ['data-flow', 'async-order'],
  pitfalls: ['stack-trace-reading'],
};
