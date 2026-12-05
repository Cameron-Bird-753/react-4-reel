// Lesson r01: Reading an unfamiliar React project (docs/architecture/
// curriculum.md, Reading & Reviewing track; docs/architecture/
// lessons-m8-spec.md section r01). The demos and variants are in place; the
// full lesson text, review questions and troubleshooting notes are written in
// the next step of this task.
import type { Lesson } from '../../../engine/types';
import { r01Variants } from './variants';

function Plain() {
  return (
    <p>
      A project is easier to read when you follow it in the order its code runs, from
      the file that starts the app to the component on screen.
    </p>
  );
}

function Technical() {
  return (
    <p>
      Start at package.json, follow the entry point and the routes, then find the
      component that renders the text on screen.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      Guessing from a search result opens the first file that contains the word, which
      may be a test file or an old component the app no longer renders.
    </p>
  );
}

export const r01Lesson: Lesson = {
  id: 'r01',
  track: 'reading',
  lab: 'shop',
  title: 'Reading an unfamiliar React project',
  plainGoal:
    'Read a small Shop project from package.json to the component on screen, then find the component for the Cart badge without guessing.',
  variants: r01Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools picker',
      steps: [
        'Select the component on screen, then read the tree above it to find the file that defines it.',
      ],
    },
  ],
  versions: {
    same: 'Reading a project follows the same files in React 18 and 19: package.json, the entry point, the routes and the components are the project’s own code, and react.dev’s “Thinking in React” describes the same top-down reading order for both versions.',
    source: 'https://react.dev/learn/thinking-in-react',
  },
  review: [
    {
      snippet: `src/archive/OldCartWidget.tsx:1: // An old cart widget. Nothing imports it now.
src/cart/CartContext.tsx:39: export function CartBadge() {`,
      question:
        'A search for "cart" lists the old widget first. Which file defines the badge the app shows?',
      choices: ['src/archive/OldCartWidget.tsx', 'src/cart/CartContext.tsx'],
      answer: 1,
      why: 'The search matches text; only the file imported by the app and rendered in the header defines the badge on screen.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read an unfamiliar React project from package.json and the entry point to the component on screen.`,
  concepts: [],
  pitfalls: [],
};
