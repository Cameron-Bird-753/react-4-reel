// Lesson i10: Error boundaries (docs/architecture/curriculum.md, Intermediate
// track; docs/architecture/lessons-m14-spec.md section i10). Step 1 registers
// the demos; step 2 replaces this shell with the lesson text of section 0.
import type { Lesson } from '../../../engine/types';
import { i10Variants } from './variants';

function Plain() {
  return <p>The plain explanation of error boundaries goes here.</p>;
}

function Technical() {
  return <p>A short technical summary of error boundaries goes here.</p>;
}

function WhatBreaks() {
  return <p>What the two Bad variants show goes here.</p>;
}

export const i10Lesson: Lesson = {
  id: 'i10',
  track: 'intermediate',
  lab: 'chat',
  title: 'Error boundaries',
  plainGoal:
    'Keep one broken chat widget from taking down the rest of the page.',
  variants: i10Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console error with component stack',
      steps: ['Read the component stack under the error.'],
    },
  ],
  versions: {
    same: 'An error boundary is a class component in both React 18 and React 19.',
    source: 'https://react.dev/blog/2024/12/05/react-19#error-handling',
  },
  review: [
    {
      snippet: `<ErrorBoundary>\n  <button onClick={() => { throw new Error('No'); }}>Send</button>\n</ErrorBoundary>`,
      question: 'Why does clicking Send not show the fallback?',
      choices: [
        'A boundary catches render errors, not errors thrown later in a click handler',
        'The button needs a type attribute before React can catch its error',
      ],
      answer: 0,
      why: 'The throw happens after the render, in the click handler.',
    },
  ],
  learnMore:
    'I am learning React (intermediate level). Explain error boundaries and what they do not catch.',
  concepts: [],
  pitfalls: ['whole-page-blank', 'boundary-does-not-catch'],
};
